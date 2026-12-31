# DevOps 与协作插件一览

除了 AI 生态外，TaskNexus 官方组织维护了覆盖 **代码托管、云原生容器、数据库诊断、对象存储、内网穿透与即时协作审批** 的全套开源插件，各插件之间还可通过可选依赖（`optional_dependencies`）与跨插件服务实现无缝联动。

## 云原生与容器交付

### Kubernetes（`k8s`）
- **仓库**：[TaskNexus/tasknexus-plugin-k8s](https://github.com/TaskNexus/tasknexus-plugin-k8s)
- **核心能力**：多集群加密托管、项目命名空间隔离、工作负载全生命周期管理、单栏浮窗资源树、Pod 实时 SSE 日志流、Web Exec 终端、CRD 通用查询与 Service Proxy、CI/CD 工作流组件及 AI MCP 运维诊断工具。

### 容器镜像中心（`container_registry`）
- **仓库**：[TaskNexus/tasknexus-plugin-container-registry](https://github.com/TaskNexus/tasknexus-plugin-container-registry)
- **可选联动**：`k8s >= 0.1.0`
- **核心能力**：Adapter 架构统一托管阿里云 ACR（个人版/企业版 EE）及标准 OCI Registry；支持 1 小时临时登录凭据签发、镜像层体积分析、自动检测 K8s 线上引用防止误删、PullSecret 自动同步、安全保留清理策略与 Push Webhook 触发器。

## 代码托管与事件触发

### GitHub 集成（`github`）
- **仓库**：[TaskNexus/tasknexus-plugin-github](https://github.com/TaskNexus/tasknexus-plugin-github)
- **核心能力**：项目级 GitHub OAuth / PAT 配置、个人多项目账号绑定、仓库下拉参数控件、工作流执行期 `AUTH_GITHUB_*` 环境变量自动注入、Push / PR / Tag / Actions Workflow Run / Release 5 类自动触发器、4 个工作流组件与 4 个 MCP 查询工具。

### GitLab 集成（`gitlab`）
- **仓库**：[TaskNexus/tasknexus-plugin-gitlab](https://github.com/TaskNexus/tasknexus-plugin-gitlab)
- **核心能力**：项目级 GitLab OAuth 与 Access Token 配置、令牌自动刷新、仓库搜索参数控件、`AUTH_GITLAB_*` 环境变量注入以及 Push / Merge Request / Tag Push / Pipeline / Release 5 类工作流触发器（支持自动同步 Webhook 与手动配置双模式）。

## 协作通知与审批闭环

### 飞书集成（`feishu`）
- **仓库**：[TaskNexus/tasknexus-plugin-lark](https://github.com/TaskNexus/tasknexus-plugin-lark)
- **核心能力**：飞书 / Lark 多域名与项目级凭证覆盖、扫码登录与自动头像同步、群聊与通讯录参数控件、Card 2.0 表单直批互动卡片与话题加急通知、官方审批 V4、文件推送、独立托管长连接网关、测试卡片发送预览以及 MCP 工具。

## 数据、存储与网络底座

| 插件 | 仓库 | 核心能力与联动 |
| :--- | :--- | :--- |
| **MySQL（`mysql`）** | [tasknexus-plugin-mysql](https://github.com/TaskNexus/tasknexus-plugin-mysql) | 加密实例凭据托管、项目库授权隔离、安全只读 SQL 查询台、跨插件只读查询服务与 AI MCP 数据库只读诊断 |
| **腾讯云 COS（`tencent_cos`）** | [tasknexus-plugin-tencent-cos](https://github.com/TaskNexus/tasknexus-plugin-tencent-cos) | 全局与项目独立多账号多桶管理、CORS 一键检测配置、STS 浏览器大文件分片直传、预签名临时分享与扫码下载、CDN 刷新预热；可选联动 `file_center` 实现内网直转 |
| **文件中心（`file_center`）** | [tasknexus-plugin-file-center](https://github.com/TaskNexus/tasknexus-plugin-file-center) | 统一管理 dufs / WebDAV / SFTP / 本地目录文件服务器，充当跨插件共享制品底座 |
| **公网隧道（`tunnel`）** | [tasknexus-plugin-tunnel](https://github.com/TaskNexus/tasknexus-plugin-tunnel) | 出向 WSS + yamux 多路复用反向隧道，通过 `webhook.public_relay` 契约在不开放内网端口的前提下安全暴露 Webhook 入口，支持 K8s 多副本托管 |
| **Agent VPN 出口（`vpn`）** | [tasknexus-plugin-vpn](https://github.com/TaskNexus/tasknexus-plugin-vpn) | 基于本地 mihomo 为客户端 Agent 提供可控 VPN 出口，并通过 `vpn.egress` 跨插件服务在任务执行期动态注入代理环境 |
