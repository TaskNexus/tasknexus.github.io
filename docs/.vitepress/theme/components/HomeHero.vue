<script setup lang="ts">
import { ArrowRight, Cpu, GitBranch, Layers, Sparkles } from 'lucide-vue-next';
import HeroWorkflowPreview from './HeroWorkflowPreview.vue';
</script>

<template>
  <section class="hero-wrap">
    <div class="hero-glow" aria-hidden="true" />
    <div class="tn-container hero-grid">
      <div class="hero-copy">
        <div class="hero-badge">
          <Sparkles :size="14" />
          <span>纯 Rust 宿主 engine-rs · SDK v2.19.0 · MIT 开源</span>
        </div>

        <h1 class="hero-title">
          下一代自动化工作流与<br />
          <span class="hero-title-accent">插件化研发协同平台</span>
        </h1>

        <p class="hero-desc">
          基于 <strong>Rust（Axum + SQLx）+ NATS JetStream + PostgreSQL + React 19</strong> 构建。内置持久化
          GraphIr v3 DAG 引擎、跨平台客户端执行 Agent、原生 Streamable HTTP MCP 服务端与热重载
          <code>http_worker</code> / <code>wasm</code> 插件运行时。
        </p>

        <div class="hero-actions">
          <a href="/guide/quickstart" class="btn-primary">
            <span>5 分钟快速开始</span>
            <ArrowRight :size="16" />
          </a>
          <a href="/plugins/overview" class="btn-secondary">探索插件生态</a>
          <a
            href="https://github.com/TaskNexus"
            target="_blank"
            rel="noreferrer"
            class="btn-ghost"
          >
            GitHub 组织
          </a>
        </div>

        <div class="hero-pillars">
          <div class="pillar-item">
            <Cpu :size="15" />
            <span>纯 Rust 单二进制宿主</span>
          </div>
          <div class="pillar-item">
            <GitBranch :size="15" />
            <span>GraphIr v3 + MiniJinja</span>
          </div>
          <div class="pillar-item">
            <Layers :size="15" />
            <span>20+ 官方开源插件</span>
          </div>
        </div>
      </div>

      <HeroWorkflowPreview />
    </div>
  </section>
</template>

<style scoped>
.hero-wrap {
  position: relative;
  padding: 64px 0 56px;
  background-color: var(--vp-c-bg);
  background-image: radial-gradient(var(--tn-canvas-dot) 1.2px, transparent 1.2px);
  background-size: 20px 20px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.hero-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(60% 55% at 76% 18%, var(--tn-accent-glow) 0%, transparent 72%),
    linear-gradient(180deg, transparent 70%, var(--vp-c-bg) 100%);
}

.hero-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.24fr);
  gap: 36px;
  align-items: center;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 13px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  background: var(--tn-card-bg);
  border: 1px solid color-mix(in srgb, var(--vp-c-brand-1) 24%, var(--vp-c-divider));
  box-shadow: var(--tn-shadow-card);
  margin-bottom: 20px;
}

.hero-title {
  margin: 0 0 18px;
  font-size: clamp(32px, 4vw, 46px);
  line-height: 1.16;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--vp-c-text-1);
}

.hero-title-accent {
  background: linear-gradient(120deg, #0033ff 0%, #3072ff 55%, #06aed4 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.dark .hero-title-accent {
  background: linear-gradient(120deg, #6694ff 0%, #3072ff 55%, #36bffa 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-desc {
  margin: 0 0 28px;
  font-size: 15.5px;
  line-height: 1.72;
  color: var(--vp-c-text-2);
}

.hero-desc strong {
  color: var(--vp-c-text-1);
  font-weight: 600;
}

.hero-desc code {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin-bottom: 28px;
}

.btn-primary,
.btn-secondary,
.btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 18px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.16s ease;
}

.btn-primary {
  background: var(--vp-button-brand-bg);
  color: #ffffff;
  box-shadow: 0 6px 18px -6px rgb(0 51 255 / 0.55);
}

.btn-primary:hover {
  background: var(--vp-button-brand-hover-bg);
  transform: translateY(-1px);
  color: #ffffff;
}

.btn-secondary {
  background: var(--tn-card-bg);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-border);
}

.btn-secondary:hover {
  border-color: var(--tn-card-border-hover);
  color: var(--vp-c-brand-1);
}

.btn-ghost {
  color: var(--vp-c-text-2);
  padding: 0 12px;
}

.btn-ghost:hover {
  color: var(--vp-c-brand-1);
}

.hero-pillars {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  padding-top: 18px;
  border-top: 1px solid var(--vp-c-divider);
}

.pillar-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-3);
}

.pillar-item svg {
  color: var(--vp-c-brand-1);
}

@media (max-width: 1080px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 32px;
  }
}

@media (max-width: 640px) {
  .hero-wrap {
    padding: 36px 0 40px;
  }
}
</style>
