# 插件依赖与准入治理

当插件生态逐步丰富时，插件之间常存在基础能力复用（例如容器镜像中心可选联动 Kubernetes 防止误删线上镜像、腾讯云 COS 可选联动文件中心执行内网直转）。TaskNexus 宿主原生提供严谨的 SemVer 依赖图解析与开源宿主边界治理机制。

## 一、插件间依赖声明（`plugin.json`）

插件可按需声明强依赖（`dependencies`）与可选依赖（`optional_dependencies`），缺省为空对象 `{}`：

```json
{
  "dependencies": {
    "core_base": "^2.0.0"
  },
  "optional_dependencies": {
    "k8s": ">=0.1.0"
  }
}
```

### 语法与校验规则

- **键名**：目标插件 `id`（须符合插件命名规范），禁止自依赖，且同一插件 ID 不可同时出现在 `dependencies` 与 `optional_dependencies` 中。
- **SemVer 版本约束**：支持 `*`、`^X.Y.Z`、`~X.Y.Z`、`>=`、`<=`、`>`、`<`、`==`、精确版本号以及逗号/空格分隔的复合区间（例如 `>=2.0.0,<3.0.0`）。
- **DAG 无环约束**：强依赖图必须构成有向无环图（DAG），循环依赖会在安装、启用与宿主启动加载阶段被严格拦截；可选依赖不参与环检测，不会阻塞安装、启停或卸载。

## 二、运行时与生命周期行为

| 生命周期阶段 | 宿主保证的确定性行为 |
| :--- | :--- |
| **启动与前端激活** | 后端运行时（`dependency.rs`）与前端激活列表（`/api/platform/plugins/active/`）均严格按强依赖拓扑序初始化，被依赖的基础插件优先就绪 |
| **市场安装与更新** | 安装前先调用 `POST /api/platform/plugins/install-plan/` 解析传递强依赖计划，确认后按拓扑序自动安装/升级/启用前置依赖；离线上传缺少强依赖或升级将破坏上游约束时返回 HTTP `409` 结构化错误 |
| **启用与禁用** | 禁用被其他已启用插件强依赖的基础插件默认返回 `409` 拦截，传 `cascade: true` 可按逆拓扑序一并禁用受影响上游插件；启用插件时传 `enable_dependencies: true` 可按拓扑序自动连带启用前置依赖 |
| **卸载保护** | 只要存在任何已安装（含已禁用）的强依赖方插件，卸载基础插件均会被严格拦截（HTTP `409`），须先卸载上游依赖插件 |

## 三、开源宿主扩展点准入红线

为保证开源宿主仓库（`tasknexus-backend-rs`、`tasknexus-frontend`、`tasknexus-client-agent`、`tasknexus-components`）长期纯净与可演进，所有涉及宿主的扩展需求必须遵守以下准入规则：

1. **零插件耦合**：开源宿主源码中严禁出现具体插件 ID、插件专属业务名词或针对单个插件的条件特判（前端由 `node frontend/scripts/check-plugin-boundaries.mjs` 自动强制校验）。
2. **通用扩展点准入四要件**：
   - 至少有 1 个真实插件使用方在同一批次落地验证；
   - 扩展点命名与协议语义完全通用；
   - 同步执行 `npm run build:plugin-sdk` 更新类型声明并刷新导出快照 `exports.test.ts`；
   - 同步提升 `SDK_VERSION` minor 版本号（对齐后端 `manifest.rs` 与前端 `packages/plugin-sdk/package.json`）。
3. **破坏性变更兼容期**：任何宿主契约的破坏性调整必须先提供兼容层并至少保留 1 个完整版本，同时核对官方注册源内所有插件的 `min_platform_version`。
