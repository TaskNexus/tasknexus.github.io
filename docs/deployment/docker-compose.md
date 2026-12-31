# Docker Compose 部署

Docker Compose 适合快速评估、中小团队单机生产部署以及本地源码二次开发。`TaskNexus/TaskNexus` 仓库提供两套标准编排文件：

- `docker-compose.prod.yml`：拉取 GHCR 预构建镜像，开箱即用，推荐快速体验与单机生产部署。
- `docker-compose.yml`：基于源码目录构建并启动前端热更新与 Rust 宿主服务，面向本地开发调试。

## 方式一：生产预构建镜像部署

```bash
curl -O https://raw.githubusercontent.com/TaskNexus/TaskNexus/main/docker-compose.prod.yml
curl -O https://raw.githubusercontent.com/TaskNexus/TaskNexus/main/.env.example
cp .env.example .env

# 修改 .env 中的敏感密码与令牌后启动
docker compose -f docker-compose.prod.yml up -d
```

服务就绪后访问 `http://localhost:18080`（可通过 `FRONTEND_PORT` 调整）。

### 容器拓扑与初始化顺序

1. `db`（`postgres:15`）与 `nats`（`nats:2.10-alpine -js`）先启动并通过健康检查；
2. `init_storage` 一次性初始化持久化卷目录并将属主调整为非 root 用户 `10001:10001`；
3. `engine-rs` 等待 `db`、`nats` 与 `init_storage` 就绪后启动，自动执行数据库迁移与首次管理员引导；
4. `frontend` 在 `engine-rs` 的 `/api/health/ready` 就绪后对外提供 Web UI 与反向代理入口。

## 方式二：从源码克隆与本地开发

```bash
git clone https://github.com/TaskNexus/TaskNexus.git
cd TaskNexus
git clone https://github.com/TaskNexus/tasknexus-backend-rs.git backend_rs
git clone https://github.com/TaskNexus/tasknexus-frontend.git frontend
docker compose up -d
```

- 前端开发服务：`http://localhost:5186`
- Rust 宿主 API：`http://localhost:18088`
- 本地开发默认管理员：`admin` / `TaskNexus123!`（可通过 `TASKNEXUS_INIT_ADMIN_PASSWORD` 覆盖）

## 完整环境变量参考（`.env`）

| 变量名 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `REGISTRY_PREFIX` | `ghcr.io/tasknexus` | 容器镜像仓库前缀 |
| `IMAGE_TAG` | `latest` | 镜像标签（生产建议锁定语义化版本，如 `v1.0.0`） |
| `FRONTEND_PORT` | `18080` | 宿主机暴露的 Web 访问端口 |
| `TIME_ZONE` | `Asia/Shanghai` | 宿主时区与 Cron 调度默认时区 |
| `DB_NAME` / `DB_USER` / `DB_PASSWORD` | `tasknexus` / `postgres` / 必填 | PostgreSQL 连接凭据 |
| `SECRET_KEY` | 必填（请替换） | 平台 JWT 签名与插件凭据加密根密钥 |
| `ENGINE_INTERNAL_TOKEN` | 必填（请替换） | 引擎内部回调与插件内部鉴权令牌 |
| `WEBHOOK_RELAY_INTERNAL_TOKEN` | 必填（请替换） | 公网隧道中继验签共享令牌 |
| `TASKNEXUS_AGENT_SIGNING_KEY` | 空（自动/可选） | 客户端 Agent 模块下发 Ed25519 签名私钥 |
| `TASKNEXUS_INIT_ADMIN_USERNAME` | `admin` | 空库首次启动创建的平台 `OWNER` 用户名 |
| `TASKNEXUS_INIT_ADMIN_EMAIL` | `admin@tasknexus.local` | 初始管理员邮箱 |
| `TASKNEXUS_INIT_ADMIN_PASSWORD` | 空（自动生成 20 位随机密码） | 指定初始管理员密码，留空则输出到首次启动日志 |
| `TASKNEXUS_DEFAULT_PLUGIN_REGISTRY_URL` | 官方公开注册源 JSON URL | 空库自动预置的插件注册源，设为 `none` 可关闭预置 |
| `PLUGIN_RELOAD_STRATEGY` | `hot` | 插件安装/升级后的热重载策略 |
| `PLUGIN_SERVICE_RUNTIME` | `process` | 插件伴生托管服务驱动（单机 Compose 使用 `process`，K8s 使用 `k8s`） |

## 持久化数据卷说明

| Volume 名称 | 容器挂载路径 | 存储内容 |
| :--- | :--- | :--- |
| `postgres_data` | `/var/lib/postgresql/data` | PostgreSQL 数据库全量数据 |
| `nats_data` | `/data` | NATS JetStream 持久化事件流与状态 |
| `engine_blob_data` | `/app/blob_data` | 工作流大体积输出与插件运行时持久化数据 |
| `plugins_data` | `/app/plugins_data` | 已安装插件解压目录与暂存包 |
| `agent_logs_data` | `/app/agent_logs` | 客户端 Agent 任务实时日志归档 |
| `media_data` | `/app/media` | 用户头像与 Agent 分发模块包 |
| `client_repo_plugin_cache_data` | `/app/client_repo_plugin_cache` | 项目仓库组件缓存 |

## 常用运维命令

```bash
# 查看各服务健康状态
docker compose -f docker-compose.prod.yml ps

# 查看首次启动随机管理员密码
docker compose -f docker-compose.prod.yml logs engine-rs | grep -A 4 "首次启动"

# 拉取新版本镜像并平滑重建
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
```
