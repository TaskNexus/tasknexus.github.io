# 工作流编排与表达式引擎

TaskNexus 工作流引擎基于 **GraphIr v3** 与 **MiniJinja** 构建，同时支持自由拓扑的 **DAG 画布视图** 与面向标准化 CI/CD 的 **固定阶段式 Stage 流水线视图**，并可通过可视化画布或原生 MCP `WorkflowSpec` JSON 直接编排。

## 节点类型与 G1 / G2 网关

### 基础执行节点

| 节点类型 | 说明 |
| :--- | :--- |
| `START` / `END` / `TRIGGER` | 工作流入口、出口与事件触发器入口节点（由插件扩展的触发器可自动作为入口并将载荷注入下游） |
| `SERVICE` | 执行内置组件（如 `client_agent`、`manual_approval`）、插件组件或项目仓库组件 |
| `SUBPROCESS` | 调用同一平台内的子工作流，支持参数映射与工作空间继承策略（`workspace_strategy`） |

### G1 控制流网关

- **`BRANCH`（分支开关）**：支持 `FIRST`（命中首条条件）、`ONLY_ONE`（严格单路命中）与 `VALUE_MATCH`（值匹配）三种路由策略。
- **`PARALLEL`（并行分叉）**：同时激活全部下游分支并发执行。
- **`CONDITIONAL`（条件并行）**：按每条出边条件动态筛选命中的分支并发执行。
- **`CONVERGE`（汇聚网关）**：支持 `all`（等待全部到达）、`any`（任一到达即放行）、`at_least`（满足最小数量）与 `direct`（直通）四种汇聚模式。

### G2 高级编排网关

- **`MAP`（动态扇出 / 归约）**：遍历数组动态展开并行子任务并汇总输出。
- **`LOOP`（循环控制）**：支持 `while`、`until` 与 `fixed_count` 固定次数循环。
- **`EVENT_GATEWAY`（事件竞态）**：同时等待多个外部信号或回调事件，并支持超时分支。
- **`DELAY`（延时等待）**：支持相对时长（`relative`）、指定时间戳（`until_timestamp`）与 Cron 时间窗（`cron_window`）。
- **`CATCH_BOUNDARY`（显式异常边界）**：捕获指定节点或子图的执行错误并转入降级/告警路径。
- **`CONCURRENCY_GATE`（并发门禁）**：控制同一工作流或资源的并发度，支持 `queue_fair`（公平排队）、`cancel_oldest`（取消最旧运行）与 `drop_new`（丢弃新请求）。

## Stage 阶段流水线模式

针对结构化 CI/CD 发布流水线，工作流可直接声明 `stages` 列表，无需手动连线 `PARALLEL` 与 `CONVERGE` 网关：

- 每个 Stage 包含 `name`、可选 `id`、汇聚模式 `join_mode`（默认 `barrier`，支持 `direct` / `any` / `at_least`）、可选执行条件 `condition` 以及阶段内并行执行的 `nodes`。
- 阶段内可穿插 `manual_approval` 人工确认卡点，到达卡点时任务进入等待审批状态，审批人可在 Web 界面、飞书互动卡片或通过 MCP `approve_task_node` 工具核对放行或驳回。

## MiniJinja 表达式与 10 大标准命名空间

所有节点输入模板、分支条件、输出提取器与变量写入表达式均统一使用纯 MiniJinja 引擎，具备严格类型比较语义（例如 `"1" == 1` 为 `false`），支持 <code v-pre>{{ ... }}</code> 与 `${...}` 两种插值写法。

| 命名空间 | 作用域与用途 |
| :--- | :--- |
| `inputs.<key>` | 工作流输入参数与已启用的项目级参数 |
| `nodes.<ref_key>.outputs.<key>` | 任意上游节点的原生输出与派生提取输出（节点还暴露 `state`、`iteration`、`duration_ms`、`error`） |
| `vars.<key>` | 工作流共享汇聚变量，支持 `exclusive_only`、`last_write_wins`、`append`、`merge_object` 合并策略 |
| `outputs.<key>` | 工作流结构化输出契约值 |
| `workflow` | 当前工作流元数据（ID、名称、版本等） |
| `project` | 所属项目元数据与环境配置 |
| `task` | 当前任务实例元数据（任务 ID、创建人等） |
| `trigger` | 触发源元数据（定时、Webhook、Git Push/PR 等事件载荷） |
| `workspace` | 当前工作区或沙箱路径、仓库与 Agent 绑定信息 |
| `event` | 事件网关或运行期外部事件载荷 |

## 三层输出数据模型

```mermaid
flowchart LR
    N1["1. 节点原生输出\nnodes.build.outputs.stdout"] --> N2["2. 节点派生提取器\noutput_extractors (MiniJinja)"]
    N2 --> N3["3. 工作流共享变量\nvars.key (多分支汇聚策略)"]
    N3 --> N4["4. 工作流输出契约\noutputs.key (供父流程 / UI / 通知消费)"]
```

1. **零配置节点引用**：每个节点拥有唯一 `ref_key`，下游直接引用 `${nodes.<ref_key>.outputs.<key>}` 即可取值，无需事先声明全局变量。
2. **节点输出提取器（`output_extractors`）**：在节点上通过表达式解析日志或 JSON 生成强类型派生字段（支持标记 `secret: true` 自动脱敏）。
3. **共享汇聚变量（`vars` + `var_writes`）**：当多条条件或并行分支需要向同一变量写入结果时，按预设合并策略确定性汇聚。
4. **工作流结构化输出契约（`outputs`）**：定义标量、嵌套对象或数组契约，供父级 `SUBPROCESS`、Webhook 回调、UI 摘要与消息通知卡片直接消费。

## 宿主内置核心组件

| 组件代码 | 名称 | 核心能力 |
| :--- | :--- | :--- |
| `client_agent` | 客户端代理执行 | 在指定标签或名称的客户端 Agent 上执行 Shell 命令或内联脚本，实时流式回传 `stdout` / `stderr`、退出码与结构化 `result` |
| `manual_approval` | 人工确认卡点 | 暂停流程等待授权成员核对放行或驳回，输出 `decision`、`approved_by`、`approval_comment` |
| `workflow_trigger_entry` | 工作流触发器入口 | 系统触发器运行时统一入口节点，向外输出 `event_type` 与 `event_summary` |

更多云原生构建、Kubernetes 发布、代码托管、对象存储、数据库与 AI 组件均以开源插件形式按需安装扩展，详见 [插件市场与官方源接入](/plugins/overview)。
