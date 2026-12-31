# 跨平台客户端执行 Agent

**TaskNexus Agent**（仓库：[TaskNexus/tasknexus-client-agent](https://github.com/TaskNexus/tasknexus-client-agent)）是纯 Rust 编写的轻量级跨平台执行代理，负责与宿主 `engine-rs` 建立持久化 WebSocket 长连接、拉取代码仓库、隔离执行构建与自动化脚本，并实时流式上报执行日志。

## 核心优势

- **轻量高效**：纯 Rust 编译，单二进制体积极小（约 `2.5 MB`），常驻内存开销低。
- **跨平台系统服务**：原生支持 Windows Service（SCM）、Linux `systemd` 与 macOS `launchd`，实现开机自启与崩溃自动恢复。
- **共享裸仓库缓存**：首次克隆仓库时在 `<workspaces_path>/.tasknexus_repo_cache` 初始化裸仓库，后续沙箱（`SANDBOX`）与新工作区仅执行增量 `git fetch` 并通过 `git clone --local` 硬链接检出，显著降低大型仓库拉取耗时与断连风险。
- **自动重连与自更新**：内置心跳保活、断线退避重连及远端版本自更新能力。
- **动态模块下发与代理支持**：支持宿主签名下发扩展模块，并支持通过配置向任务与 Git 操作自动注入 HTTP/HTTPS 代理环境变量。

## 获取与编译

### 方式一：从 GitHub Releases 下载

前往 [TaskNexus/tasknexus-client-agent Releases](https://github.com/TaskNexus/tasknexus-client-agent/releases) 下载对应操作系统与 CPU 架构的预编译二进制文件。

### 方式二：从源码编译

需要 Rust `1.70+` 工具链：

```bash
git clone https://github.com/TaskNexus/tasknexus-client-agent.git
cd tasknexus-client-agent/agent
cargo build --release
```

编译产物位于 `target/release/tasknexus-agent`（Windows 下为 `tasknexus-agent.exe`）。

## 配置文件说明

Agent 的全部运行参数统一由 YAML 配置文件管理，不依赖复杂的命令行覆盖参数：

```yaml
server: wss://your-tasknexus-host/ws/agent/
name: Build-Runner-Linux-01
workspaces_path: /var/lib/tasknexus/workspaces

log_level: INFO
heartbeat_interval: 30
reconnect_interval: 5

# 代理配置（可选，执行命令与 git clone/fetch 时自动注入大小写代理环境变量）
# http_proxy: http://127.0.0.1:7890
# https_proxy: http://127.0.0.1:7890
# no_proxy: localhost,127.0.0.1,.local

# 本地共享裸仓库缓存（默认启用）
repo_cache_enabled: true
# repo_cache_dir: /var/lib/tasknexus/workspaces/.tasknexus_repo_cache
```

## 运行与系统服务部署

### 前台直接运行（调试推荐）

```bash
tasknexus-agent run --config /absolute/path/to/config.yaml
```

### 安装为系统服务（生产推荐）

::: warning 必须使用绝对路径
执行 `service install` 时，`--config` 参数必须传入配置文件的**绝对路径**，且需使用管理员（Windows）或 `root`（Linux / macOS）权限执行。
:::

```bash
# 安装系统服务
tasknexus-agent service install --config /absolute/path/to/config.yaml

# 启动 / 查看状态 / 重启 / 停止 / 卸载
tasknexus-agent service start
tasknexus-agent service status
tasknexus-agent service restart
tasknexus-agent service stop
tasknexus-agent service uninstall
```

各操作系统对应的服务注册位置：

| 操作系统 | 服务管理机制 | 注册名称 / 路径 |
| :--- | :--- | :--- |
| **Linux** | `systemd` | `/etc/systemd/system/tasknexus-agent.service` |
| **macOS** | `launchd` | `/Library/LaunchDaemons/com.tasknexus.agent.plist` |
| **Windows** | Windows Service（SCM） | 服务名 `tasknexus`（自动配置故障重启策略） |

## 工作空间模式说明

在工作流配置中，可按任务隔离需求选择三种工作空间策略：

| 模式 | 行为说明 | 适用场景 |
| :--- | :--- | :--- |
| `NONE` | 不检出代码仓库，直接执行远程命令或插件节点 | 运维诊断、API/K8s/数据库编排 |
| `WORKSPACE` | 复用指定标签的持久化工作区目录，支持增量构建缓存 | 大型项目频繁增量编译 |
| `SANDBOX` | 每次运行基于本地共享裸仓快速创建隔离临时目录，执行完毕自动清理 | 并发 CI 构建、无状态测试与打包发布 |
