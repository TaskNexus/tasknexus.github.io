# 5 分钟快速开始

本指南演示如何使用 GitHub Container Registry（GHCR）预构建镜像，在 5 分钟内通过 Docker Compose 启动完整的 TaskNexus 平台，并同步官方开源插件市场。

## 前提条件

- 已安装 [Docker](https://docs.docker.com/get-docker/) 与 [Docker Compose v2](https://docs.docker.com/compose/install/)
- 宿主机 `18080` 端口可用（可在 `.env` 中通过 `FRONTEND_PORT` 修改）

## 第一步：下载编排文件并配置环境变量

```bash
mkdir tasknexus && cd tasknexus

curl -O https://raw.githubusercontent.com/TaskNexus/TaskNexus/main/docker-compose.prod.yml
curl -O https://raw.githubusercontent.com/TaskNexus/TaskNexus/main/.env.example

cp .env.example .env
```

建议编辑 `.env`，将以下生产密钥替换为高强度随机值：

- `DB_PASSWORD`：PostgreSQL 数据库密码
- `SECRET_KEY`：平台会话签名与插件密钥加解密根密钥
- `ENGINE_INTERNAL_TOKEN`：内部回调与组件通信令牌
- `WEBHOOK_RELAY_INTERNAL_TOKEN`：公网隧道中继验签令牌

::: tip 初始管理员密码策略
- 若在 `.env` 中设置了 `TASKNEXUS_INIT_ADMIN_PASSWORD`，空库首次启动将按指定密码创建平台 `OWNER` 账号（默认用户名 `admin`）。
- 若留空，`engine-rs` 会自动生成 **20 位高强度随机密码** 并打印在首次启动日志中。
:::

## 第二步：启动全量服务

```bash
docker compose -f docker-compose.prod.yml up -d
```

检查所有容器是否进入健康状态：

```bash
docker compose -f docker-compose.prod.yml ps
```

当未手动设置 `TASKNEXUS_INIT_ADMIN_PASSWORD` 时，从 `engine-rs` 日志获取首次启动生成的随机管理员密码：

```bash
docker compose -f docker-compose.prod.yml logs engine-rs | grep -A 4 "首次启动"
```

## 第三步：登录 Web 控制台并同步官方插件源

1. 浏览器访问 `http://localhost:18080`，使用 `admin` 与初始密码登录（登录后建议尽快在个人设置中修改密码）。
2. 空库启动时，系统已自动预置官方公开插件注册源 `TaskNexus Official`（指向 `TaskNexus/tasknexus-plugin-registry`）。
3. 进入 **插件管理 → 注册源**，点击 **同步**，即可在插件市场在线浏览、解析依赖并一键安装 Kubernetes、GitHub、GitLab、飞书集成、TaskNexus AI 等官方插件。

## 第四步：验证健康探针

```bash
curl -fsS http://localhost:18080/api/health/live
curl -fsS http://localhost:18080/api/health/ready
curl -fsS http://localhost:18080/api/health/startup
```

## 下一步

- [Docker Compose 完整配置](/deployment/docker-compose) — 查看源码本地开发模式与全量 `.env` 参数说明
- [Kubernetes 部署指南](/deployment/kubernetes) — 将 TaskNexus 部署至生产 K8s 或本地 Kind 集群
- [接入客户端执行 Agent](/guide/client-agent) — 注册你的第一台构建机或远程执行节点
- [连接原生 MCP 服务端](/reference/mcp) — 为 AI 客户端配置 `/mcp` 与个人访问令牌（PAT）
