# 镜像构建与运维参考

本文档汇总 TaskNexus 官方容器镜像矩阵、维护者自动化发版流程、自建镜像滚动发布脚本以及公网 Webhook 隧道边缘服务的部署方式。

## 容器镜像构建矩阵

| 镜像名 | Dockerfile | Build Context | 目标架构 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| `ghcr.io/tasknexus/engine-rs` | `backend_rs/Dockerfile` | `backend_rs` | `linux/amd64` | Rust `tasknexus-engine-service` 发布二进制，非 root 用户 `appuser`（UID `10001`） |
| `ghcr.io/tasknexus/frontend` | `Dockerfile.frontend.prod` | `frontend` | `linux/amd64, linux/arm64` | Node 22 构建 React 19 / Vite 静态产物 + Nginx Alpine |
| `ghcr.io/tasknexus/tasknexus-tunnel` | `tasknexus-plugin-tunnel/tunnel/Dockerfile` | `tasknexus-plugin-tunnel/tunnel` | `linux/amd64` | 可选公网 Webhook 反向隧道边缘服务端 |

## GitHub Actions 自动构建与发布（维护者）

主仓库 `.github/workflows/build-and-publish.yml` 支持两种触发方式：

1. **语义化标签推送**：推送 `v*` 标签（如 `v1.2.0`）自动构建并推送 `engine-rs` 与 `frontend` 至 `ghcr.io/tasknexus/*`，自动生成 `1.2.0`、`1.2`、`sha-*` 与 `latest` 标签。
2. **手动按需触发（`workflow_dispatch`）**：在 GitHub Actions 页面指定 `target`（`all` / `engine-rs` / `frontend`）与自定义 `tag`。

::: info 首次推送新包可见性
首次向 GHCR 推送新镜像包后，需在 GitHub Organization Packages 设置中将包可见性调整为 **Public**，外部用户方可匿名拉取。
:::

## 自建镜像构建与集群滚动发布

当你在私有环境中自行维护镜像源时，可复制 `ops/deploy/envs/cluster.env.example` 创建私有环境配置（已被 `.gitignore` 忽略），随后执行统一发布脚本：

```bash
# 全量构建并滚动发布 engine-rs 与 frontend
bash ops/deploy/publish.sh all --env-file ops/deploy/envs/production.env

# 仅发布 Rust 宿主或前端
bash ops/deploy/publish.sh engine-rs --env-file ops/deploy/envs/production.env
bash ops/deploy/publish.sh frontend --env-file ops/deploy/envs/production.env
```

也可直接通过 Python 发布脚本推送 `engine-rs`：

```bash
python ops/deploy/publish_engine_rs.py \
  --registry ghcr.io \
  --image-namespace tasknexus \
  --kube-namespace tasknexus
```

## 健康探针与可观测性

`engine-rs` 提供标准的 Kubernetes 三态探针接口：

| 探针接口 | 适用探针 | 校验语义 |
| :--- | :--- | :--- |
| `GET /api/health/live` | `livenessProbe` | 进程事件循环存活检查 |
| `GET /api/health/startup` | `startupProbe` | 数据库迁移、核心初始化与插件运行时引导完成检查 |
| `GET /api/health/ready` | `readinessProbe` | 数据库与 NATS 连通性检查，决定是否承接入口流量 |

## 公网 Webhook 隧道边缘服务（可选）

若 TaskNexus 主集群部署在企业内网且不希望开放公网入站端口，但仍需接收 GitHub / GitLab / 容器镜像中心等公网 Webhook 事件，可配合官方 **公网隧道插件（`tasknexus-plugin-tunnel`）** 部署轻量边缘服务端：

- **Docker Compose 方式**：使用 `ops/webhook-relay/docker-compose.public-server.yml` 在具备公网入口的节点启动 `ghcr.io/tasknexus/tasknexus-tunnel`。
- **Kubernetes 方式**：基于 `ops/k8s/public-relay/` 与 `ops/k8s/overlays/public-relay-example/` 部署边缘服务及 Ingress。
- 内网 TaskNexus 安装 `tunnel` 插件后由内向外主动建立 WSS + yamux 多路复用长连接，宿主 Webhook 与工作流触发器入口将通过通用服务契约 `webhook.public_relay` 自动切换为公网安全回调地址并完成令牌验签。
