# 组织仓库全景与贡献指南

**TaskNexus** GitHub 组织（[https://github.com/TaskNexus](https://github.com/TaskNexus)）采用“核心子仓 + 独立开源插件仓 + 官方注册中心 + 独立文档站”的多仓解耦拓扑，每个仓库职责单一、版本独立演进。

## 核心平台仓库

| 仓库 | 默认分支 | 技术栈 | 职责说明 |
| :--- | :---: | :--- | :--- |
| [TaskNexus/TaskNexus](https://github.com/TaskNexus/TaskNexus) | `main` | Docker Compose / Kustomize / Python | 开源开箱即用编排根仓、K8s 清单、插件打包脚本与 GHCR 构建工作流 |
| [TaskNexus/tasknexus-backend-rs](https://github.com/TaskNexus/tasknexus-backend-rs) | `main` | Rust / Axum / SQLx / NATS / Wasmi | 纯 Rust 核心宿主引擎 `engine-rs`、内置数据库迁移与 `tasknexus-plugin-sdk` |
| [TaskNexus/tasknexus-frontend](https://github.com/TaskNexus/tasknexus-frontend) | `main` | React 19 / Vite / Tailwind 4 / Flow | Web 可视化控制台、设计系统与 `@tasknexus/plugin-sdk` / `@tasknexus/vite-plugin` |
| [TaskNexus/tasknexus-client-agent](https://github.com/TaskNexus/tasknexus-client-agent) | `main` | Rust / Tokio / WebSocket | 跨平台客户端执行代理（Windows / Linux / macOS） |
| [TaskNexus/tasknexus-components](https://github.com/TaskNexus/tasknexus-components) | `main` | Python / Schema | 开源基础工作流组件集 |
| [TaskNexus/tasknexus-plugin-registry](https://github.com/TaskNexus/tasknexus-plugin-registry) | `main` | JSON Index | 官方公开插件市场注册源索引（含各版本 SHA256 与依赖元数据） |
| [TaskNexus/tasknexus.github.io](https://github.com/TaskNexus/tasknexus.github.io) | `main` | VitePress / Vue 3 | 本官方组织文档站（GitHub Pages 自动部署） |

## 常用本地校验命令

提交 Pull Request 前，请按改动所属仓库执行对应检查：

| 目标仓库 | 推荐检查与测试命令 |
| :--- | :--- |
| `tasknexus-backend-rs` | `cargo check --workspace`、`cargo test --workspace` |
| `tasknexus-frontend` | `npm run type-check`、`npm run lint`、`npm test`、`npm run build`、`node scripts/check-plugin-boundaries.mjs` |
| `tasknexus-client-agent/agent` | `cargo test`、`cargo build --release` |
| `tasknexus.github.io` | `npm run check`、`npm run docs:build` |

## 工程规范与贡献约定

- **开源边界**：宿主核心仓库严禁耦合具体插件 ID、内部域名或私有配置，插件扩展必须通过通用宿主扩展点接入。
- **模块化与单文件行数控制**：遵循单一职责原则，Rust 生产源码建议控制在 `250 ~ 500` 行（上限 `800` 行），前端源码建议 `100 ~ 300` 行（上限 `500` 行）。
- **换行符与凭据安全**：所有文本文件保持纯 LF（`\n`）换行；严禁提交 `.env`、密钥、Token 或真实集群凭据。
- **开源协议**：TaskNexus 核心与官方公开插件采用 [MIT License](https://github.com/TaskNexus/TaskNexus/blob/main/LICENSE) 开源发布。
