# AI 助手与多厂商 CLI 生态

TaskNexus 采用 **“中枢编排 + 厂商适配器解耦”** 的插件化 AI 架构：由核心插件 `TaskNexus AI` 统一提供对话工作台、项目模型分组、MCP 工具挂载、跨插件服务与外部 PAT 接口，再按需安装不同 AI CLI 厂商适配器插件，在远端客户端执行 Agent 上安全调度真实工程级编码智能体。

```mermaid
flowchart LR
    UI["Web 对话 / 工作流 AI 节点 / 外部 PAT"] --> AI["TaskNexus AI 核心插件\n(tasknexus-plugin-ai)"]
    AI --> RAG["知识库 RAG 插件\n(混合检索上下文)"]
    AI --> MCP["宿主 & 插件 MCP 工具集\n(K8s / MySQL / GitHub / COS...)"]
    AI --> V1["Claude Code / Codex / Gemini"]
    AI --> V2["Cursor / DeepSeek / Antigravity"]
    AI --> V3["Kiro / CodeBuddy"]
    V1 & V2 & V3 --> Agent["跨平台客户端执行 Agent\n(沙箱 / 工作区隔离执行)"]
```

## 核心智能中枢

### TaskNexus AI（`ai`）
- **仓库**：[TaskNexus/tasknexus-plugin-ai](https://github.com/TaskNexus/tasknexus-plugin-ai)
- **核心能力**：
  - 提供独立 Web 对话工作台与工作流协作节点会话，支持审批人/评论人头像展示与完整审计留痕；
  - 支持项目级加密模型分组配置与项目级 MCP Server 管理；
  - 向上游及其他插件暴露 `ai.model_groups`、`ai.mcp_servers` 等跨插件解耦服务与外部 PAT 调用接口；
  - 已接入平台数据自动清理扩展点，支持任务删除级联清理工作流会话与历史运行记录回收。

### 知识库 RAG（`knowledge`）
- **仓库**：[TaskNexus/tasknexus-plugin-knowledge](https://github.com/TaskNexus/tasknexus-plugin-knowledge)
- **核心能力**：
  - 支持多源文档同步、分段索引与向量 + 关键词混合检索；
  - 提供命中测试台验证召回质量，并通过 MCP 与跨插件服务为 AI 对话及排障工作流注入精准领域知识。

## 官方 AI CLI 厂商适配器矩阵（8 家）

所有厂商插件均通过统一扩展契约接入 `TaskNexus AI`，你只需在团队中安装实际使用的 CLI 适配器：

| 插件仓库 | 适配 CLI | 典型场景 |
| :--- | :--- | :--- |
| [tasknexus-plugin-ai-claude](https://github.com/TaskNexus/tasknexus-plugin-ai-claude) | Claude Code CLI | 复杂仓库重构、缺陷根因分析与自动化代码评审 |
| [tasknexus-plugin-ai-codex](https://github.com/TaskNexus/tasknexus-plugin-ai-codex) | OpenAI Codex CLI | 沙箱代码生成、测试补全与自动化变更提交 |
| [tasknexus-plugin-ai-gemini](https://github.com/TaskNexus/tasknexus-plugin-ai-gemini) | Gemini CLI | 超长上下文跨仓库分析、文档整理与方案生成 |
| [tasknexus-plugin-ai-cursor](https://github.com/TaskNexus/tasknexus-plugin-ai-cursor) | Cursor CLI（`cursor-agent`） | 远端构建机或开发节点自动迭代任务 |
| [tasknexus-plugin-ai-deepseek](https://github.com/TaskNexus/tasknexus-plugin-ai-deepseek) | DeepSeek Harness（`dsh`） | 高性价比高频自动化推理与脚本生成 |
| [tasknexus-plugin-ai-antigravity](https://github.com/TaskNexus/tasknexus-plugin-ai-antigravity) | Antigravity CLI（`agy`） | 端到端多步骤研发与运维任务自动化 |
| [tasknexus-plugin-ai-kiro](https://github.com/TaskNexus/tasknexus-plugin-ai-kiro) | Kiro CLI | 规约驱动的自动化需求拆解与实现 |
| [tasknexus-plugin-ai-codebuddy](https://github.com/TaskNexus/tasknexus-plugin-ai-codebuddy) | CodeBuddy CLI | 多模型协同编码与企业工具链集成 |
