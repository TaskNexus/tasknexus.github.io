<script setup lang="ts">
import { Bot, Boxes, Container, GitFork, Shield, Terminal } from 'lucide-vue-next';

const METRICS = [
  { value: 'engine-rs', label: '纯 Rust 控制面与 DAG 执行引擎' },
  { value: 'GraphIr v3', label: '持久化状态机 + MiniJinja 表达式' },
  { value: '~2.5 MB', label: '跨平台 Rust 客户端 Agent 二进制' },
  { value: '20+ 插件', label: '官方开源插件与 AI CLI 厂商矩阵' },
];

const CAPABILITIES = [
  {
    icon: GitFork,
    title: '可视化 DAG 与 Stage 编排',
    description:
      '支持 Branch、Parallel、Converge、Map、Loop、Delay、EventGateway、CatchBoundary 等 G1/G2 网关，提供 10 大标准命名空间与零配置三层输出引用。',
    chips: ['GraphIr v3', 'MiniJinja', 'Stage 流水线'],
    link: '/guide/workflow-engine',
  },
  {
    icon: Bot,
    title: '原生 Streamable HTTP MCP',
    description:
      '内置 /mcp 端点与 PAT 鉴权，聚合 22 个宿主编排工具及所有已安装插件的 MCP 能力，让 Claude、Cursor、Antigravity 等 AI 客户端直接创建、校验并驱动工作流。',
    chips: ['Streamable HTTP', 'PAT 鉴权', 'WorkflowSpec'],
    link: '/reference/mcp',
  },
  {
    icon: Terminal,
    title: '跨平台 Rust 客户端 Agent',
    description:
      '单二进制约 2.5 MB，覆盖 Windows、Linux、macOS 系统服务部署；内置共享裸仓库缓存、沙箱/工作区隔离、实时日志流与自动重连自更新。',
    chips: ['共享裸仓缓存', '沙箱隔离', '自更新'],
    link: '/guide/client-agent',
  },
  {
    icon: Boxes,
    title: '热重载插件运行时与托管服务',
    description:
      '支持独立进程 http_worker 与沙箱 Wasm 双运行时，可通过 plugin.json 声明托管伴生服务（K8s / 进程双驱动）、定时任务、触发器、数据清理器与前端联邦界面。',
    chips: ['http_worker', 'Wasm', 'managed_services'],
    link: '/plugin-dev/quickstart',
  },
  {
    icon: Shield,
    title: '多维触发与企业级治理',
    description:
      '内置定时调度、Webhook、公网隧道中继与插件事件触发；支持人工确认卡点、两层插件权限管控、统一密钥加密存储与全平台数据自动清理审计。',
    chips: ['人工卡点', 'RBAC', '公网隧道'],
    link: '/plugin-dev/dependencies-and-governance',
  },
  {
    icon: Container,
    title: 'Docker 与 Kubernetes 开箱即用',
    description:
      'engine-rs 启动时自动完成 PostgreSQL 基线初始化与增量迁移、高强度初始管理员密码引导及官方插件源预置，提供标准 Compose 与 Kustomize Base/Overlay。',
    chips: ['GHCR 镜像', '自动迁移', 'Kustomize'],
    link: '/deployment/docker-compose',
  },
];
</script>

<template>
  <section class="metrics-band">
    <div class="tn-container metrics-grid">
      <div v-for="metric in METRICS" :key="metric.value" class="metric-cell">
        <div class="metric-value">{{ metric.value }}</div>
        <div class="metric-label">{{ metric.label }}</div>
      </div>
    </div>
  </section>

  <section class="tn-section">
    <div class="tn-container">
      <div class="tn-section-header">
        <span class="tn-eyebrow">核心能力架构</span>
        <h2 class="tn-section-title">面向研发自动化与 AI 协同的一体化底座</h2>
        <p class="tn-section-desc">
          将确定性的 DAG 流水线执行、跨机房 Agent 调度与开放式插件扩展统一在同一套高性能 Rust 宿主之上。
        </p>
      </div>

      <div class="bento-grid">
        <a
          v-for="capability in CAPABILITIES"
          :key="capability.title"
          :href="capability.link"
          class="bento-card"
        >
          <div class="bento-icon">
            <component :is="capability.icon" :size="20" />
          </div>
          <h3 class="bento-title">{{ capability.title }}</h3>
          <p class="bento-desc">{{ capability.description }}</p>
          <div class="bento-chips">
            <span v-for="chip in capability.chips" :key="chip" class="bento-chip">{{ chip }}</span>
          </div>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.metrics-band {
  background: var(--vp-c-bg-alt);
  border-bottom: 1px solid var(--vp-c-divider);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  padding-top: 24px;
  padding-bottom: 24px;
}

.metric-cell {
  padding: 6px 12px;
  border-left: 2px solid color-mix(in srgb, var(--vp-c-brand-1) 30%, transparent);
}

.metric-value {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}

.metric-label {
  margin-top: 4px;
  font-size: 13px;
  color: var(--vp-c-text-3);
}

.bento-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.bento-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  border-radius: 16px;
  background: var(--tn-card-bg);
  border: 1px solid var(--tn-card-border);
  box-shadow: var(--tn-shadow-card);
  text-decoration: none;
  transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}

.bento-card:hover {
  transform: translateY(-2px);
  border-color: var(--tn-card-border-hover);
  box-shadow: var(--tn-shadow-elevated);
}

.bento-icon {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  margin-bottom: 16px;
}

.bento-title {
  margin: 0 0 10px;
  font-size: 16.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.bento-desc {
  margin: 0 0 18px;
  font-size: 13.8px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
  flex: 1;
}

.bento-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.bento-chip {
  font-size: 11.5px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 6px;
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg-soft);
}

@media (max-width: 960px) {
  .metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .bento-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .metrics-grid,
  .bento-grid {
    grid-template-columns: 1fr;
  }
}
</style>
