<script setup lang="ts">
import { computed, ref } from 'vue';
import { ArrowUpRight, Check, Copy, Terminal } from 'lucide-vue-next';

interface QuickstartTab {
  id: string;
  label: string;
  filename: string;
  summary: string;
  docHref: string;
  docLabel: string;
  code: string;
}

const QUICKSTART_TABS: QuickstartTab[] = [
  {
    id: 'compose',
    label: 'Docker Compose 一键体验',
    filename: 'shell · GHCR 预构建镜像',
    summary: '无需本地编译，直接拉取 ghcr.io/tasknexus 预构建镜像并在 http://localhost:18080 启动完整平台。',
    docHref: '/deployment/docker-compose',
    docLabel: '查看 Docker Compose 完整指南',
    code: `BASE="https://raw.githubusercontent.com/TaskNexus/TaskNexus/main"
curl -O "$BASE/docker-compose.prod.yml"
curl -O "$BASE/.env.example"
cp .env.example .env

docker compose -f docker-compose.prod.yml up -d
docker compose -f docker-compose.prod.yml logs engine-rs | grep -A 4 "首次启动"`,
  },
  {
    id: 'k8s',
    label: 'Kubernetes Kustomize',
    filename: 'shell · K8s Base 冷启动',
    summary: '适用于任意含默认 StorageClass 的集群（Kind / k3s / 云厂商 K8s），内置 PostgreSQL 与 NATS JetStream。',
    docHref: '/deployment/kubernetes',
    docLabel: '查看 Kubernetes 部署指南',
    code: `kubectl apply -f ops/k8s/base/00-namespace.yaml
kubectl -n tasknexus create secret generic tasknexus-secret \\
  --from-literal=DB_PASSWORD="<POSTGRES_PASSWORD>" \\
  --from-literal=ENGINE_INTERNAL_TOKEN="<ENGINE_INTERNAL_TOKEN>" \\
  --from-literal=SECRET_KEY="<SECRET_KEY>" \\
  --from-literal=WEBHOOK_RELAY_INTERNAL_TOKEN="<WEBHOOK_RELAY_INTERNAL_TOKEN>"

kubectl apply -k ops/k8s/base
kubectl -n tasknexus get deploy,sts,pods`,
  },
  {
    id: 'agent',
    label: '客户端执行 Agent',
    filename: 'shell · 系统服务安装',
    summary: '在构建机或目标主机安装约 2.5 MB 的 Rust 客户端代理，自动启用共享裸仓库缓存与断线重连。',
    docHref: '/guide/client-agent',
    docLabel: '查看客户端 Agent 文档',
    code: `tasknexus-agent service install --config /absolute/path/to/config.yaml
tasknexus-agent service start
tasknexus-agent service status`,
  },
  {
    id: 'mcp',
    label: 'AI 客户端接入 MCP',
    filename: 'json · Streamable HTTP /mcp',
    summary: '在 TaskNexus 个人设置签发 PAT 后，即可让任意兼容 MCP 的 AI 客户端直接编排与观测工作流。',
    docHref: '/reference/mcp',
    docLabel: '查看原生 MCP 工具文档',
    code: `{
  "mcpServers": {
    "tasknexus": {
      "url": "https://your-tasknexus-host/mcp",
      "headers": {
        "Authorization": "Bearer tn_pat_xxxxxxxxxxxxxxxx"
      }
    }
  }
}`,
  },
];

const activeTabId = ref<string>(QUICKSTART_TABS[0].id);
const copied = ref(false);

const activeTab = computed(
  () => QUICKSTART_TABS.find((tab) => tab.id === activeTabId.value) ?? QUICKSTART_TABS[0],
);

async function copyCode() {
  await navigator.clipboard.writeText(activeTab.value.code);
  copied.value = true;
  window.setTimeout(() => {
    copied.value = false;
  }, 1800);
}
</script>

<template>
  <section class="tn-section quickstart-section">
    <div class="tn-container">
      <div class="quickstart-layout">
        <div class="quickstart-intro">
          <span class="tn-eyebrow">即刻上手</span>
          <h2 class="tn-section-title">几条命令完成从本地体验到生产部署</h2>
          <p class="tn-section-desc">
            空库启动自动初始化 PostgreSQL 表结构、生成 20 位高强度初始管理员密码并预置官方公开插件源，进入插件管理点击同步即可在线安装。
          </p>

          <div class="tab-list">
            <button
              v-for="tab in QUICKSTART_TABS"
              :key="tab.id"
              type="button"
              class="tab-item"
              :class="{ active: tab.id === activeTab.id }"
              @click="activeTabId = tab.id"
            >
              <span class="tab-dot" />
              <span>{{ tab.label }}</span>
            </button>
          </div>
        </div>

        <div class="terminal-card">
          <div class="terminal-header">
            <div class="terminal-title">
              <Terminal :size="14" />
              <span>{{ activeTab.filename }}</span>
            </div>
            <button type="button" class="copy-button" @click="copyCode">
              <Check v-if="copied" :size="14" />
              <Copy v-else :size="14" />
              <span>{{ copied ? '已复制' : '复制' }}</span>
            </button>
          </div>

          <pre class="terminal-code"><code>{{ activeTab.code }}</code></pre>

          <div class="terminal-footer">
            <p class="terminal-summary">{{ activeTab.summary }}</p>
            <a :href="activeTab.docHref" class="terminal-link">
              <span>{{ activeTab.docLabel }}</span>
              <ArrowUpRight :size="15" />
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.quickstart-section {
  background: var(--vp-c-bg-alt);
  border-top: 1px solid var(--vp-c-divider);
  border-bottom: 1px solid var(--vp-c-divider);
}

.quickstart-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: 36px;
  align-items: start;
}

.tab-list {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 12px 14px;
  border-radius: 11px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  background: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  text-align: left;
  transition: all 0.15s ease;
}

.tab-item:hover {
  background: var(--tn-card-bg);
  border-color: var(--tn-card-border);
  color: var(--vp-c-text-1);
}

.tab-item.active {
  background: var(--tn-card-bg);
  border-color: var(--tn-card-border-hover);
  color: var(--vp-c-brand-1);
  box-shadow: var(--tn-shadow-card);
}

.tab-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--vp-c-border);
}

.tab-item.active .tab-dot {
  background: var(--vp-c-brand-1);
}

.terminal-card {
  border-radius: 16px;
  background: #16181d;
  border: 1px solid rgb(255 255 255 / 0.1);
  box-shadow: var(--tn-shadow-elevated);
  overflow: hidden;
  color: #f4f6fb;
}

.terminal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #1d2028;
  border-bottom: 1px solid rgb(255 255 255 / 0.08);
}

.terminal-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 600;
  color: #c8ceda;
}

.copy-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  color: #e4e8f0;
  background: rgb(255 255 255 / 0.08);
  border: 1px solid rgb(255 255 255 / 0.1);
  cursor: pointer;
}

.copy-button:hover {
  background: rgb(255 255 255 / 0.14);
}

.terminal-code {
  margin: 0;
  padding: 20px;
  overflow-x: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 1.7;
  color: #eef2ff;
}

.terminal-footer {
  padding: 16px 20px;
  background: #1a1d24;
  border-top: 1px solid rgb(255 255 255 / 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.terminal-summary {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: #aeb7c7;
}

.terminal-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  color: #7ca4ff;
  text-decoration: none;
  white-space: nowrap;
}

.terminal-link:hover {
  color: #a9c4ff;
}

@media (max-width: 960px) {
  .quickstart-layout {
    grid-template-columns: 1fr;
  }

  .terminal-footer {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
