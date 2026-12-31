# 什么是 TaskNexus

**TaskNexus** 是一个基于 **纯 Rust 宿主（`engine-rs`）+ NATS JetStream + PostgreSQL + React 19** 构建的开源自动化工作流编排与插件化研发协同平台。

它将确定性的持久化 DAG 流水线执行、跨平台客户端执行 Agent、原生 Streamable HTTP MCP 服务端与热重载插件运行时融合在同一底座上，既适用于团队级 CI/CD 与运维自动化，也支持作为 AI 智能体编排与工程工具治理中枢。

## 核心特性

### 1. 纯 Rust 单二进制宿主引擎（`engine-rs`）
控制面 REST/SSE API、持久化 DAG 状态机、定时与 Webhook 调度器、Agent WebSocket 网关、原生 MCP 服务以及 `http_worker` / `wasm` 插件运行时全部集成在 `engine-rs` 中，启动即自动完成 PostgreSQL 基线初始化与增量迁移，运维链路极简。

### 2. GraphIr v3 工作流编排与 MiniJinja 表达式
支持可视化画布编排与固定阶段式 CI/CD Stage 流水线双模式。引擎原生覆盖 `BRANCH`、`PARALLEL`、`CONDITIONAL`、`CONVERGE`、`MAP`、`LOOP`、`DELAY`、`EVENT_GATEWAY`、`CATCH_BOUNDARY`、`CONCURRENCY_GATE` 等全套网关，并通过 **10 大标准命名空间** 与 **三层输出模型** 实现零配置跨节点数据传递。

### 3. 跨平台客户端执行 Agent
使用 Rust 编写的客户端代理 `tasknexus-agent` 体积仅约 `2.5 MB`，支持 Windows、Linux、macOS 以原生系统服务运行，内置断线自动重连、心跳检测、共享裸仓库缓存、工作区/沙箱隔离及一键自更新。

### 4. 热重载插件生态与伴生托管服务
插件可自由选择独立进程（`http_worker`）或沙箱模块（`wasm`）运行时，不仅可扩展工作流组件、触发器、参数控件、AI MCP 工具、定时任务和数据清理策略，还能通过 `managed_services` 声明伴生常驻服务并由宿主在 Kubernetes 或进程模式下自动托管生命周期。

### 5. 原生 Streamable HTTP MCP 服务端
宿主直接暴露 `/mcp` 端点（PAT 鉴权），开箱提供 22 个工作流与任务编排工具，并自动聚合所有已启用插件注册的 MCP 工具，让 Claude、Cursor、Codex、Gemini、Antigravity 等 AI 客户端直接以结构化 WorkflowSpec 设计、校验、执行并观测流水线。

## 开源核心组件拓扑

| 组件 | 技术栈 | 默认容器镜像 | 职责 |
| :--- | :--- | :--- | :--- |
| `engine-rs` | Rust（Axum + SQLx） | `ghcr.io/tasknexus/engine-rs` | 控制面 REST/SSE API、DAG 引擎、定时调度、Agent 网关、MCP 服务与插件运行时 |
| `frontend` | React 19 + Vite + Nginx | `ghcr.io/tasknexus/frontend` | 可视化工作流编排 UI、任务实时监控、插件联邦加载与反向代理 |
| `nats` | NATS 2.10 JetStream | `nats:2.10-alpine` | 持久化事件总线与异步调度队列 |
| `db` | PostgreSQL 15+ | `postgres:15` | 业务数据、工作流快照与执行状态存储（由 `engine-rs` 自动迁移） |

## 延伸阅读

- [5 分钟快速开始](/guide/quickstart) — 使用预构建 GHCR 镜像一键拉起全量服务
- [系统架构总览](/guide/architecture) — 深入了解 `engine-rs` 内部模块与入口路由矩阵
- [工作流编排与表达式引擎](/guide/workflow-engine) — 掌握 GraphIr v3、MiniJinja 与网关语义
- [插件市场与官方源接入](/plugins/overview) — 浏览 20 个官方开源插件与 AI CLI 厂商矩阵
