# 原生 Streamable HTTP MCP 服务端

TaskNexus Rust 宿主内置原生 **Streamable HTTP MCP（Model Context Protocol）服务端**，无需额外运行桥接进程。AI 助手或 IDE 代理只需配置 `/mcp` 端点与个人访问令牌（PAT），即可直接读取平台工作流规范、查询组件、编排并校验 WorkflowSpec、触发任务、查看实时日志以及放行审批卡点。

同时，所有已安装插件在 `plugin.json` 中注册的 `mcp_tools`（例如 Kubernetes 集群诊断、MySQL 只读查询、GitHub 检索、腾讯云 COS、飞书消息与知识库检索）都会在同一个 `/mcp` 端点下按用户权限自动聚合暴露。

## 客户端接入配置

1. 登录 TaskNexus Web 控制台，在 **个人设置 → 访问令牌（PAT）** 创建个人访问令牌，并按需勾选允许访问的 MCP 工具范围。
2. 在支持 Streamable HTTP MCP 的 AI 客户端（如 Claude Desktop、Cursor、Antigravity 等）中添加服务配置：

```json
{
  "mcpServers": {
    "tasknexus": {
      "url": "https://your-tasknexus-host/mcp",
      "headers": {
        "Authorization": "Bearer tn_pat_xxxxxxxxxxxxxxxx"
      }
    }
  }
}
```

::: warning 鉴权与权限边界
`/mcp` 端点仅接受有效 PAT 鉴权，并严格继承该 PAT 所属用户的项目权限、插件访问白名单以及操作级角色权限；所有敏感输出与密钥参数均在服务端自动脱敏。
:::

## 内置宿主 MCP 工具清单（22 个）

### 1. 规约、项目与组件发现

| 工具名 | 用途说明 |
| :--- | :--- |
| `get_workflow_spec` | 获取最新版 GraphIr v3 + MiniJinja WorkflowSpec 完整规约与 JSON Schema |
| `list_projects` | 列出当前用户有权限访问的项目列表 |
| `get_project_create_options` | 获取指定项目的环境列表、工作空间标签与工作流标签选项 |
| `list_components` | 查询平台内置组件、已启用插件组件及指定项目的仓库组件 |
| `get_component` | 查询单个组件的完整输入/输出 Schema 与说明 |

### 2. 工作流编排与执行

| 工具名 | 用途说明 |
| :--- | :--- |
| `list_workflows` | 查询项目下的工作流列表 |
| `get_workflow` | 获取工作流详情与结构化定义 |
| `validate_workflow` | 静态校验 WorkflowSpec（图结构、MiniJinja 语法、必填参数与端口连接） |
| `create_workflow` | 将合法 WorkflowSpec 编译为 GraphIr v3 + UiLayout 并创建工作流 |
| `update_workflow` | 更新已有工作流定义并记录历史版本 |
| `execute_workflow` | 传入参数立即触发工作流运行并返回任务 ID |

### 3. 任务观测与人工审批

| 工具名 | 用途说明 |
| :--- | :--- |
| `get_task` | 查询任务整体运行状态、耗时与结构化输出契约 |
| `get_task_nodes` | 查询任务内全部节点的执行状态、输出及是否处于 `waiting_approval` 审批态 |
| `get_task_node_logs` | 读取指定任务节点的标准输出与错误日志 |
| `approve_task_node` | 对处于 `RUNNING` 审批态的 `manual_approval` 节点执行 `approve` 或 `reject` 并填写审批备注 |

### 4. Webhook 触发任务管理

| 工具名 | 用途说明 |
| :--- | :--- |
| `list_webhook_tasks` | 列出已配置的 Webhook 触发任务 |
| `get_webhook_task` | 查看单个 Webhook 任务详情与回调地址（接入公网隧道时自动展示公网中继地址） |
| `create_webhook_task` | 创建新的 Webhook 触发规则 |
| `update_webhook_task` | 更新 Webhook 规则、参数映射或过滤条件 |
| `toggle_webhook_task` | 启用或禁用 Webhook 任务 |
| `regenerate_webhook_task_token` | 轮换 Webhook 鉴权令牌 |
| `delete_webhook_task` | 删除 Webhook 任务 |

## 推荐的 AI 编排标准流程

当使用 AI 智能体通过 MCP 自主创建并运行一条新工作流时，平台推荐按如下确定性步骤执行：

```mermaid
flowchart LR
    S1["1. list_projects\nget_project_create_options"] --> S2["2. list_components\nget_component"]
    S2 --> S3["3. 起草 WorkflowSpec\nvalidate_workflow"]
    S3 --> S4["4. create_workflow\nexecute_workflow"]
    S4 --> S5["5. get_task / get_task_nodes\nget_task_node_logs"]
```

通过 `validate_workflow` 前置静态校验，AI 客户端在真正落库创建或执行前即可捕获表达式拼写错误、参数缺失与非法环路，大幅提升自动化编排成功率。
