# 前端 SDK 与扩展点规范

TaskNexus 前端插件基于 **React 19 + TypeScript + Vite** 构建，通过 `@tasknexus/plugin-sdk`（当前版本 `2.19.0`）与 `@tasknexus/vite-plugin` 接入宿主联邦运行环境，共享宿主的路由、鉴权、主题色板、基础组件库与查询缓存。

## 一、核心接入原则

1. **单一导入来源**：插件前端仅允许从 `@tasknexus/plugin-sdk` 导入宿主能力，并通过 `@tasknexus/vite-plugin` 构建联邦产物。
2. **类型声明自动同步**：宿主在修改 `frontend/src/plugin-sdk/` 或 `frontend/src/ui/themes/foundation.css` 后执行 `npm run build:plugin-sdk` 自动生成 `packages/plugin-sdk/dist/index.d.ts` 与 `packages/vite-plugin/styles/foundation-tokens.css`；严禁在插件仓库手写 `plugin-sdk.d.ts`。
3. **语义化导出稳定性**：宿主维护运行时导出快照测试 `exports.test.ts`，破坏性删除或重命名公开导出必须提升 SDK 主版本号。

## 二、核心前端扩展点能力

| 扩展点 | 起始 SDK 版本 | 能力说明 |
| :--- | :---: | :--- |
| **全局配置与项目配置页** | `2.0.0+` | 挂载至 `/plugins/:pluginId/config` 全局配置与项目级设置分组，统一接入 `SettingsSection`、`SecretField`、`ConnectionTestBar`、`SaveBar` 等宿主标准表单组件 |
| **客户端 Agent 设置扩展** | `2.9.0+` | `settings.clientAgents` 挂载至「TaskNexus Agent → 全局设置」，`settings.clientAgentDetail` 按 `feature` 挂载至 `/client-agents/:id` 单机详情页，支持 `order` 排序与权限覆写 |
| **两层权限与角色目录** | `2.10.0+` | 导出 `PLATFORM_ROLE_DEFINITIONS`、`usePlatformRoles`、`usePlatformUsers`、`PlatformRoleMultiSelect`、`PlatformUserMultiSelect`、`usePermission` 与 `usePluginPermissions` |
| **托管伴生服务运维面板** | `2.12.0+` | 通过 `pluginsApi` 托管服务接口与 `PluginManagedServiceItem` 查看伴生服务状态、重启、轮换令牌、查询实时日志或配置外部地址覆写 |
| **工作流编排触发器 UI** | `2.16.0+` | 通过 `definePlugin({ workflowTriggers: [...] })` 注册触发器图标、默认配置、画布摘要胶囊、标准输出列表与右侧配置面板 `configComponent`，输出参数自动进入下游 `${...}` 变量选择器 |
| **原生数据清理页签** | `2.17.0+` | 后端声明 `cleanup_providers` 后，宿主自动在 `/plugins/:pluginId/config?scope=cleanup` 挂载原生托管的「数据清理」页签（无需插件重复手写前端页面） |

## 三、插件前端示例结构

```ts
import { definePlugin } from '@tasknexus/plugin-sdk';
import { DemoConfigPage } from './pages/DemoConfigPage';
import { DemoTriggerConfig } from './components/DemoTriggerConfig';

export default definePlugin({
  settings: {
    general: DemoConfigPage,
  },
  workflowTriggers: [
    {
      key: 'webhook_event',
      name: '示例事件触发',
      configComponent: DemoTriggerConfig,
      outputs: [
        { key: 'event_id', label: '事件 ID', type: 'string' },
        { key: 'payload', label: '事件载荷', type: 'object' },
      ],
    },
  ],
});
```

## 四、样式 Token 与字体规范

插件前端必须通过宿主提供的 CSS Token 入口复用浅/深双主题变量与自托管字体栈，不得重复打包字体文件或依赖外网字体 CDN：

```css
@import '@tasknexus/vite-plugin/tokens.css';
```

### 字体编码约定
- **正文 / UI 字体（`--font-sans`）**：拉丁字母与数字使用宿主自托管 `Google Sans Flex`，中文回退至系统原生字体（macOS `PingFang SC`、Windows `Microsoft YaHei UI` / `Microsoft YaHei`、Linux `Noto Sans`）。
- **代码 / 等宽字体（`--font-mono`）**：拉丁字母与数字使用宿主自托管 `Google Sans Code`，中文回退至 `Sarasa Mono SC` 或系统原生字体。
- **严禁硬编码旧字体栈**：禁止写入 `Consolas`、`JetBrains Mono`、`Cascadia Mono`、`Fira Code`、`Inter` 或裸 `font-family: monospace` / `sans-serif`。
- **使用边界**：仅代码编辑器、代码块、JSON、脚本与表达式使用 `font-mono`（或 `<Textarea mono>`）；参数 Key、环境变量、ID、版本号、耗时、URL/路径、Token 与变量标签统一使用正文 `Google Sans Flex`（数字对齐可加 `tabular-nums`）。
- **第三方编辑器与终端覆写**：集成 CodeMirror 时覆盖 `.cm-scroller` 与补全列表为 `var(--font-mono)`；集成 xterm.js 等 Canvas/WebGL 渲染器时通过 `getComputedStyle(document.documentElement).getPropertyValue('--font-mono')` 动态读取并在 `document.fonts?.ready` 后重测尺寸。
