# 清单规范与 Rust 宿主契约

TaskNexus 插件通过 `plugin.json` 声明全部能力边界，并通过 Rust SDK `tasknexus-plugin-sdk`（`backend_rs/sdks/plugin-rust`）与宿主 `engine-rs` 的 `/_internal/host/*` 内部稳定 HTTP 接口交互。

## 一、`plugin.json` 清单核心字段

权威定义位于 `backend_rs/crates/plugin-runtime/src/manifest.rs`（当前平台版本 `1.0.0`，宿主 SDK 版本 `2.19.0`）：

| 分组 | 字段名 | 用途说明 |
| :--- | :--- | :--- |
| **运行形态** | `runtime`、`backend.binary`、`backend.wasm`、`frontend.entry`、`frontend.styles` | 指定 `http_worker` / `wasm` 运行产物与前端联邦入口 |
| **路由与鉴权** | `api_mounts`、`ws_mounts`、`anonymous_routes`、`pat_only_routes`、`allowed_hosts` | 声明挂载至宿主的 HTTP/SSE 与 WebSocket 前缀及特殊鉴权白名单 |
| **权限与服务** | `permissions`、`permission_groups`、`services`、`managed_services` | 注册操作级权限定义、跨插件服务与托管伴生服务 |
| **平台扩展** | `components`、`triggers`、`mcp_tools`、`periodic_tasks`、`cleanup_providers`、`workflow_spec_docs`、`third_party_account_providers`、`avatar_providers`、`git_providers` | 向工作流编排、MCP、调度器、数据清理与账号体系注册扩展能力 |
| **版本与依赖** | `min_platform_version`、`sdk_version`、`dependencies`、`optional_dependencies` | 声明平台与 SDK 兼容性以及插件间 SemVer 依赖约束 |

## 二、Rust 插件 SDK 与 `/_internal/host/*` 稳定契约

插件必须通过 `tasknexus-plugin-sdk` 调用宿主能力，禁止绕过契约直接耦合宿主内部未公开实现：

| 能力模块 | SDK 入口 / 宿主内部路径 | 用途与稳定性承诺 |
| :--- | :--- | :--- |
| **调用方上下文与内部鉴权** | `HostCallerContext::from_headers`、`verify_plugin_internal_token_strict` | 解析宿主注入的 `x-tasknexus-user-id` / `x-tasknexus-username`（百分号编码）/ `x-tasknexus-role` / `x-tasknexus-auth-type`，严格校验 `x-tasknexus-plugin-token` |
| **跨插件解耦服务** | `HostClient::list_services` / `call_service`<br>`GET /_internal/host/services`、`POST /_internal/host/services/{service_name}/call` | 按前缀发现并调用其他已启用插件注册的服务，支持透传调用方上下文 |
| **任务 SDK 与执行回调** | `HostClient::call_task_sdk`、`CallbackClient::complete` / `fail`<br>`POST /_internal/host/sdk/tasks/{action}`、`POST /internal/v1/callbacks/{complete,fail}` | 任务启停、交互等待、节点输出摘要及组件异步执行完成/失败回调 |
| **权限与平台目录** | `HostClient::call_permission_sdk`<br>`POST /_internal/host/sdk/permissions/{action}` | 查询平台角色与成员目录、校验插件访问白名单与两层操作级权限 |
| **插件与项目配置** | `HostClient::get_plugin_config` / `get_project_plugin_config`<br>`GET /_internal/host/plugins/{plugin_id}/config` | 读取全局配置与项目级覆写配置 |
| **密钥加解密与哈希** | `HostClient::encrypt_secret` / `decrypt_secret`、`hash_token_pbkdf2_sha256`<br>`POST /_internal/host/crypto/{encrypt,decrypt}` | 统一密钥加解密与 PBKDF2-SHA256 令牌校验 |
| **托管伴生服务发现** | `HostClient::get_managed_service` / `list_managed_services`<br>`GET /_internal/host/managed-services/{plugin_id}[/{service_name}]` | 获取伴生服务的内网端点（或管理员覆写外部地址）与随机鉴权令牌 |
| **用户头像同步** | `POST /_internal/host/users/{user_id}/avatar-sync-if-empty` | 当用户未设置头像时自动从外部地址同步 |
| **客户端 Agent 协同** | `/_internal/host/client-agents/*` | Agent 模块同步、动作调用、流式任务派发/取消与工作空间解析 |
| **Wasm 导出调用** | `POST /_internal/host/wasm/{plugin_id}/{function_name}` | 调用已加载 Wasm 插件导出的函数 |

## 三、宿主回调插件的反向钩子

当插件在 `plugin.json` 中声明对应能力后，Worker 需实现以下内部约定路由：

- **工作流触发器**：`POST /_internal/triggers/{trigger_key}/handle`
- **数据自动清理**：`/_internal/cleanup/providers`（预览 Dry-Run 与执行接口）
- **第三方账号绑定与环境变量解析**：`/_internal/third_party_accounts/{check_binding,resolve_env}`
- **头像提供方**：`/_internal/avatar-providers/{key}/{status,fetch}`
- **测试通知发送（SDK 2.18.0+）**：`POST /_internal/hooks/test_task_notify`
- **跨插件服务调用**：`POST /_internal/services/{service_name}/call`（必须直接返回方法结果 JSON，禁止额外包裹 `{"result": ...}` 外层信封）

## 四、集群环境变量与长连接安全契约

### 1. 自动注入的集群环境变量
宿主拉起 `http_worker` 子进程时，除 `PLUGIN_*`、`TASKNEXUS_HOST_URL`、`DATABASE_URL`（声明 `requires_host_db` 时）与 `SECRET_KEY` 外，还会注入：
- `TASKNEXUS_NATS_URL` / `NATS_URL`：供多副本插件接入 NATS Core Pub/Sub 与 JetStream KV 协同状态；
- `TASKNEXUS_INSTANCE_ID`：优先取 `POD_NAME`，回退 `HOSTNAME` 或随机 UUID，用于标识当前宿主副本。

### 2. SSE 与 WebSocket 透传
- **SSE 流式接口**：挂载于 `/api/stream/<plugin>/` 下由 `engine-rs` 原生异步流式透传；
- **WebSocket 透传**：通过 `ws_mounts` 声明前缀，宿主外层强制剥离客户端伪造的 `x-tasknexus-*` 身份头后再注入可信身份头，同时过滤内部令牌头（`x-engine-token`、`x-tasknexus-plugin-token`）与 Hop-by-Hop 头，其余业务头（如 `Authorization`、`Sec-WebSocket-Protocol`）全量透传。

## 五、托管伴生服务与周期任务

### 托管伴生服务（`managed_services`，SDK 2.12.0+）
适合需要独立常驻网关、代理或专用协议守护进程的插件（如飞书长连接网关、公网隧道客户端）：
- 支持声明端口、健康检查路径、随机鉴权环境变量、持久化目录、容器镜像与副本数 `replicas`（`1..4`），或按平台架构声明 SHA256 二进制；
- 环境变量模板支持 `${PORT}`、`${DATA_DIR}` 与 `${HOST_INTERNAL_URL}`；
- 宿主在安装、升级、启用、禁用与卸载阶段自动完成资源编排、滚动更新与持久化卷清理，兼容 Kubernetes 容器驱动（`PLUGIN_SERVICE_RUNTIME=k8s`）与单机子进程监管驱动（`PLUGIN_SERVICE_RUNTIME=process`）。

### 插件周期任务（`periodic_tasks`，SDK 2.14.0+）
在 `plugin.json` 中声明 Cron 计划，由 `engine-rs` 内置调度器统一触发回调；插件禁用或卸载时宿主自动停止并清理调度状态。
