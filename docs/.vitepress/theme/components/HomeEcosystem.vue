<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';
import { ArrowRight, ArrowUpRight, FolderGit2 } from 'lucide-vue-next';
import { CORE_REPOSITORIES, OFFICIAL_PLUGINS } from '../data/plugins';

const { isDark } = useData();
const featuredPlugins = computed(() => OFFICIAL_PLUGINS.filter((plugin) => plugin.inRegistry));
</script>

<template>
  <section class="tn-section">
    <div class="tn-container">
      <div class="ecosystem-head">
        <div class="tn-section-header ecosystem-header-compact">
          <span class="tn-eyebrow">官方开源插件市场</span>
          <h2 class="tn-section-title">开箱即用的研发、云原生与 AI 插件矩阵</h2>
          <p class="tn-section-desc">
            平台空库部署自动预置官方公开插件源，覆盖容器镜像、Kubernetes、代码托管、飞书审批、数据库诊断与 8 家主流 AI CLI 厂商。
          </p>
        </div>
        <a href="/plugins/overview" class="view-all-link">
          <span>查看全部 20 个开源插件</span>
          <ArrowRight :size="16" />
        </a>
      </div>

      <div class="plugin-grid">
        <a
          v-for="plugin in featuredPlugins"
          :key="plugin.id"
          :href="plugin.repoUrl"
          target="_blank"
          rel="noreferrer"
          class="plugin-card"
        >
          <div class="plugin-card-top">
            <img
              :src="isDark ? plugin.iconDark : plugin.icon"
              :alt="plugin.name"
              class="plugin-icon"
            />
            <div class="plugin-meta">
              <div class="plugin-name-row">
                <span class="plugin-name">{{ plugin.name }}</span>
                <span class="plugin-version">v{{ plugin.version }}</span>
              </div>
              <span class="plugin-category">{{ plugin.categoryLabel }}</span>
            </div>
            <ArrowUpRight :size="15" class="external-icon" />
          </div>
          <p class="plugin-summary">{{ plugin.summary }}</p>
        </a>
      </div>

      <div class="repo-block">
        <div class="tn-section-header">
          <span class="tn-eyebrow">GitHub 组织拓扑</span>
          <h2 class="tn-section-title">TaskNexus 核心开源仓库</h2>
          <p class="tn-section-desc">
            所有宿主核心、前端 SDK、客户端 Agent、官方注册中心与插件仓均在 TaskNexus 组织下统一维护。
          </p>
        </div>

        <div class="repo-grid">
          <div v-for="repo in CORE_REPOSITORIES" :key="repo.name" class="repo-card">
            <div class="repo-head">
              <div class="repo-name-group">
                <FolderGit2 :size="16" class="repo-icon" />
                <a :href="repo.url" target="_blank" rel="noreferrer" class="repo-name">
                  {{ repo.name }}
                </a>
              </div>
              <span class="repo-label">{{ repo.label }}</span>
            </div>
            <p class="repo-desc">{{ repo.description }}</p>
            <div class="repo-foot">
              <span class="repo-stack">{{ repo.stack }}</span>
              <a :href="repo.docsLink" class="repo-doc-link">阅读文档</a>
            </div>
          </div>
        </div>
      </div>

      <div class="cta-banner">
        <div class="cta-content">
          <h2 class="cta-title">开始构建你的自动化研发协同平台</h2>
          <p class="cta-desc">
            只需 Docker Compose 或 Kubernetes 集群即可在 5 分钟内运行 TaskNexus，或使用脚手架创建属于你的第一个 Rust / Wasm 插件。
          </p>
        </div>
        <div class="cta-actions">
          <a href="/guide/quickstart" class="cta-primary">立即部署体验</a>
          <a href="/plugin-dev/quickstart" class="cta-secondary">开发第一个插件</a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ecosystem-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 32px;
}

.ecosystem-header-compact {
  margin-bottom: 0;
}

.view-all-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 15px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  text-decoration: none;
  white-space: nowrap;
}

.view-all-link:hover {
  background: color-mix(in srgb, var(--vp-c-brand-1) 15%, transparent);
}

.plugin-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.plugin-card {
  display: flex;
  flex-direction: column;
  padding: 18px;
  border-radius: 14px;
  background: var(--tn-card-bg);
  border: 1px solid var(--tn-card-border);
  box-shadow: var(--tn-shadow-card);
  text-decoration: none;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.plugin-card:hover {
  transform: translateY(-2px);
  border-color: var(--tn-card-border-hover);
}

.plugin-card-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.plugin-icon {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  flex-shrink: 0;
}

.plugin-meta {
  min-width: 0;
  flex: 1;
}

.plugin-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.plugin-name {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.plugin-version {
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  padding: 1px 7px;
  border-radius: 999px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.plugin-category {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.external-icon {
  color: var(--vp-c-text-3);
  flex-shrink: 0;
}

.plugin-summary {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.repo-block {
  margin-top: 72px;
}

.repo-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.repo-card {
  display: flex;
  flex-direction: column;
  padding: 20px;
  border-radius: 14px;
  background: var(--tn-card-bg);
  border: 1px solid var(--tn-card-border);
}

.repo-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 10px;
}

.repo-name-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.repo-icon {
  color: var(--vp-c-brand-1);
  flex-shrink: 0;
}

.repo-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  text-decoration: none;
  word-break: break-all;
}

.repo-name:hover {
  color: var(--vp-c-brand-1);
}

.repo-label {
  align-self: flex-start;
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
}

.repo-desc {
  margin: 0 0 14px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  flex: 1;
}

.repo-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--vp-c-divider);
}

.repo-stack {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.repo-doc-link {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  white-space: nowrap;
}

.cta-banner {
  margin-top: 72px;
  padding: 36px 40px;
  border-radius: 20px;
  background: linear-gradient(135deg, #0033ff 0%, #085afc 55%, #1d4ed8 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  box-shadow: 0 20px 44px -18px rgb(0 51 255 / 0.55);
}

.cta-title {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #ffffff;
}

.cta-desc {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.65;
  color: rgb(255 255 255 / 0.86);
  max-width: 620px;
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  flex-shrink: 0;
}

.cta-primary,
.cta-secondary {
  display: inline-flex;
  align-items: center;
  height: 42px;
  padding: 0 18px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.15s ease;
}

.cta-primary {
  background: #ffffff;
  color: #0033ff;
}

.cta-secondary {
  background: rgb(255 255 255 / 0.14);
  color: #ffffff;
  border: 1px solid rgb(255 255 255 / 0.28);
}

.cta-primary:hover,
.cta-secondary:hover {
  transform: translateY(-1px);
}

@media (max-width: 960px) {
  .ecosystem-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .plugin-grid,
  .repo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cta-banner {
    flex-direction: column;
    align-items: flex-start;
    padding: 28px 24px;
  }
}

@media (max-width: 640px) {
  .plugin-grid,
  .repo-grid {
    grid-template-columns: 1fr;
  }
}
</style>
