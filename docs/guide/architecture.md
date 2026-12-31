# 系统架构总览

TaskNexus 采用精简而高内聚的云原生架构：核心控制面、编排引擎、调度器、Agent 网关、MCP 服务和插件运行时全部收敛在纯 Rust 进程 `engine-rs` 中，依赖组件仅包含 **PostgreSQL** 与 **NATS JetStream**。

## 整体拓扑图

```mermaid
flowchart LR
    Users["浏览器 / MCP 客户端\n客户端 Agent"] --> Ing["Ingress / Docker 入口"]
    Ing -->|"/"| FE["frontend :80\nReact 19 + Nginx"]
    Ing -->|"/api · /ws · /mcp · /sso"| ENG["engine-rs :8080\n控制面 + DAG 引擎 + Agent 网关\nMCP 服务 + 插件运行时"]
    FE -->|"/api/ · /ws/ · /mcp"| ENG
    ENG --> NATS["NATS 2.10 JetStream\n事件总线与队列"]
    ENG --> PG["PostgreSQL 15+\n状态与快照存储"]
    PSVC["插件托管伴生服务\ntn-psvc-*"] -->|"内网回调"| ENG
```

## 入口路由矩阵

无论是单机 Docker Compose 还是 Kubernetes Ingress，平台均遵循统一的入口路由边界：

| 路径前缀 | 上游 Service | 用途说明 |
| :--- | :--- | :--- |
| `/` | `frontend:80` | Web UI 静态资源；前端 Nginx 同步内置 `/api/`、`/ws/`、`/mcp`、`/sso/` 反向代理，便于单入口部署 |
| `/api` | `engine-rs:8080` | 控制面 REST API、SSE 流式接口（`/api/stream/*`）、插件反向代理与健康探针 `/api/health/*` |
| `/ws` | `engine-rs:8080` | 任务实时事件流、客户端 Agent WebSocket 网关、实时日志与插件 `ws_mounts` 透传 |
| `/mcp` | `engine-rs:8080` | 原生 Streamable HTTP MCP 服务端（仅允许 PAT 鉴权） |
| `/sso` | `engine-rs:8080` | 平台单点登录与 OAuth 回调入口 |

::: info 流式与长连接透传保障
前端 Nginx 对 `/api/stream/` 关闭了 `proxy_buffering` 与响应缓存，并将读写超时延长至 `3600s`；对 `/ws/` 完整透传 `Upgrade` 与 `Connection` 头，由 `engine-rs` 在外层剥离伪造的 `x-tasknexus-*` 请求头后统一鉴权并转发至对应插件 Worker。
:::

## `engine-rs` 内部模块划分

Rust 后端仓库 `TaskNexus/tasknexus-backend-rs` 采用 Workspace 多 Crate 解耦设计：

| Crate | 核心职责 |
| :--- | :--- |
| `tasknexus-graph-ir` | GraphIr v3 工作流中间表示、图结构校验与拓扑分析 |
| `tasknexus-expr-engine` | 基于 MiniJinja 的严格类型模板与条件表达式求值引擎（含 Fuel 防死循环限制） |
| `tasknexus-engine-core` | 持久化 DAG 执行器、G1/G2 网关状态机、子流程、并发门禁、崩溃恢复与工作空间管理 |
| `tasknexus-scheduler` | 定时 Cron 调度与插件周期任务调度器 |
| `tasknexus-agent-gateway` | 客户端 Agent WebSocket 网关、Ed25519 签名验证、模块下发与日志流汇聚 |
| `tasknexus-plugin-runtime` | `plugin.json` 清单解析、SemVer 依赖图校验、`http_worker` 进程监管与 `wasmi` Wasm 运行时 |
| `tasknexus-control-plane` | 全量 REST/SSE/WS 控制面接口、权限校验、密钥加解密、数据清理与托管服务监管 |
| `tasknexus-mcp-server` | 原生 Streamable HTTP MCP 服务端、WorkflowSpec 编译器与 22 个内置编排工具 |
| `tasknexus-blob-store` | 大体积节点输入输出与运行产物归档存储 |
| `tasknexus-plugin-sdk` | 供 Rust 插件直接引用的宿主契约 SDK（`HostClient`、`HostCallerContext`、`CallbackClient`） |

## 启动引导与零外部迁移 Job

`engine-rs` 内置了完整数据库迁移与首次启动自举逻辑：

1. **自动建库与增量迁移**：启动时检测核心表状态，空库自动应用纯净开源基线 `0000_public_baseline.sql`，随后按顺序执行全部增量 SQLx 迁移。
2. **首次管理员引导**：若用户表为空且未设置 `TASKNEXUS_INIT_ADMIN_DISABLED=true`，自动创建平台 `OWNER` 账号（支持环境变量指定密码或生成 20 位高强度随机密码）。
3. **默认插件源预置**：若注册源表为空且未设置 `TASKNEXUS_DEFAULT_PLUGIN_REGISTRY_URL=none`，自动写入官方公开插件注册源。
4. **插件与托管服务自愈**：启动后按强依赖拓扑序自动拉起已启用插件的 `http_worker` / `wasm` 实例，并同步协调其声明的 `managed_services`。
