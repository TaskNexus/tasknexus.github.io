# Kubernetes 部署指南

`TaskNexus/TaskNexus` 仓库在 `ops/k8s/` 中提供了完整的标准 Kustomize 清单，覆盖开箱即用的 `base`、生产定制 `overlays` 模板、本地 Kind 集群一键脚本以及可选的公网 Webhook 隧道边缘服务端。

## Kustomize 目录结构

```text
ops/k8s/
├── base/                                    # 开箱即用完整 Base（PostgreSQL + NATS + engine-rs + frontend + Ingress）
│   ├── kustomization.yaml
│   ├── 00-namespace.yaml
│   ├── 01-pvc.yaml                          # 默认 StorageClass RWO 存储卷
│   ├── 02-rbac.yaml                         # 插件托管伴生服务与构建 Job 所需 RBAC
│   ├── 03-configmap.yaml
│   ├── 04-secrets.template.yaml             # Secret 键名模板（不含真实凭据）
│   ├── 10-postgres.yaml
│   ├── 11-nats.yaml
│   ├── 20-engine-rs.yaml
│   ├── 30-frontend.yaml
│   └── 50-ingress.yaml
├── public-relay/                            # 可选：公网 Webhook 隧道边缘服务端
├── overlays/
│   ├── example/                             # 自定义镜像源 / 外置 PostgreSQL / RWX 存储 / 自定义域名 Overlay 模板
│   └── public-relay-example/                # 公网隧道边缘服务端 Overlay 模板
└── kind/
    ├── kind-with-ingress.yaml               # 本地 Kind + ingress-nginx 配置
    └── create-kind-cluster.sh               # 一键创建本地 Kind 集群
```

## 快速冷启动（开箱即用 Base）

适用于具备默认 `StorageClass` 的任意 Kubernetes 集群（Kind、Minikube、k3s、Docker Desktop 或云厂商托管集群）：

```bash
# 1. 创建命名空间与核心 Secret
kubectl apply -f ops/k8s/base/00-namespace.yaml
kubectl -n tasknexus create secret generic tasknexus-secret \
  --from-literal=DB_PASSWORD="<POSTGRES_PASSWORD>" \
  --from-literal=ENGINE_INTERNAL_TOKEN="<ENGINE_INTERNAL_TOKEN>" \
  --from-literal=SECRET_KEY="<SECRET_KEY>" \
  --from-literal=WEBHOOK_RELAY_INTERNAL_TOKEN="<WEBHOOK_RELAY_INTERNAL_TOKEN>" \
  --from-literal=TASKNEXUS_INIT_ADMIN_PASSWORD="<INITIAL_ADMIN_PASSWORD>"

# 2. 应用 Kustomize Base
kubectl apply -k ops/k8s/base

# 3. 观察工作负载就绪状态
kubectl -n tasknexus get deploy,sts,pods -o wide
```

::: tip 未设置初始管理员密码时
省略 `TASKNEXUS_INIT_ADMIN_PASSWORD` 键后，`engine-rs` 会自动生成 20 位高强度随机密码并打印到日志：
```bash
kubectl -n tasknexus logs deploy/engine-rs | grep -A 4 "首次启动"
```
:::

## 本地 Kind 一键体验

如果希望在本机体验完整的 Kubernetes 调度与插件容器托管服务（`PLUGIN_SERVICE_RUNTIME=k8s`）：

```bash
bash ops/k8s/kind/create-kind-cluster.sh
```

集群就绪后按上一节创建 `tasknexus-secret` 并执行 `kubectl apply -k ops/k8s/base`，随后使用端口转发访问：

```bash
kubectl -n tasknexus port-forward svc/frontend 18080:80
```

## 生产环境定制（Kustomize Overlay）

生产集群通常需要外置高可用 PostgreSQL、RWX 共享存储（多副本 `engine-rs` 共享插件与制品卷）、私有镜像仓库与 TLS 域名。可直接基于模板创建生产 Overlay：

```bash
cp -r ops/k8s/overlays/example ops/k8s/overlays/production
# 编辑 ops/k8s/overlays/production 下的 ConfigMap 补丁、镜像地址与 Ingress 域名
kubectl kustomize ops/k8s/overlays/production
kubectl apply -k ops/k8s/overlays/production
```

### Kubernetes 下的插件伴生托管服务

在 K8s 清单中，`02-rbac.yaml` 已为 `engine-rs` 授予本命名空间内管理插件伴生服务（`tn-psvc-*`）所需的最小化 RBAC 权限。配置 `PLUGIN_SERVICE_RUNTIME=k8s` 后，安装如飞书长连接网关、公网隧道等声明了 `managed_services` 的插件时，宿主会自动完成 Deployment / Service / PVC 的创建、滚动升级、缩容与卸载清理。

## 验收与快速回滚

```bash
# 等待滚动更新完成
kubectl -n tasknexus rollout status deploy/engine-rs --timeout=300s
kubectl -n tasknexus rollout status deploy/frontend --timeout=300s

# 发生异常时快速回滚至上一版本
kubectl -n tasknexus rollout undo deploy/engine-rs
kubectl -n tasknexus rollout undo deploy/frontend
```
