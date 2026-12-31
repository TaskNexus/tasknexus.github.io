<script setup lang="ts">
import { computed, ref } from 'vue';
import { useData } from 'vitepress';
import { CheckCircle2, ShieldCheck } from 'lucide-vue-next';
import { HERO_SCENARIOS, type PreviewNode } from '../data/heroScenarios';

const { isDark } = useData();
const activeScenarioId = ref<string>(HERO_SCENARIOS[0].id);

const activeScenario = computed(
  () => HERO_SCENARIOS.find((scenario) => scenario.id === activeScenarioId.value) ?? HERO_SCENARIOS[0],
);

function resolveIcon(node: PreviewNode): string | undefined {
  return isDark.value ? node.iconDark ?? node.iconLight : node.iconLight;
}
</script>

<template>
  <div class="hero-canvas-card">
    <div class="canvas-topbar">
      <div class="canvas-tabs">
        <button
          v-for="scenario in HERO_SCENARIOS"
          :key="scenario.id"
          type="button"
          class="canvas-tab"
          :class="{ active: scenario.id === activeScenario.id }"
          @click="activeScenarioId = scenario.id"
        >
          {{ scenario.label }}
        </button>
      </div>
      <div class="canvas-live">
        <CheckCircle2 :size="13" />
        <span>{{ activeScenario.totalDuration }}</span>
      </div>
    </div>

    <div class="canvas-stage">
      <div class="canvas-meta-row">
        <span class="meta-chip">{{ activeScenario.triggerLabel }}</span>
        <span class="meta-chip meta-chip-subtle">PARALLEL · CONVERGE</span>
      </div>

      <div class="dag-flow">
        <div class="dag-column dag-column-single">
          <div class="dag-node dag-node-success">
            <div class="node-icon">
              <img :src="resolveIcon(activeScenario.trigger)" :alt="activeScenario.trigger.title" />
            </div>
            <div class="node-body">
              <div class="node-title-row">
                <span class="node-title">{{ activeScenario.trigger.title }}</span>
                <span class="node-time">{{ activeScenario.trigger.duration }}</span>
              </div>
              <div class="node-sub">{{ activeScenario.trigger.subtitle }}</div>
            </div>
          </div>
        </div>

        <svg class="dag-connectors" viewBox="0 0 40 128" fill="none" aria-hidden="true">
          <path d="M0 64 C 20 64, 18 28, 40 28" class="edge-success" />
          <path d="M0 64 C 20 64, 18 100, 40 100" class="edge-success" />
        </svg>

        <div class="dag-column dag-column-split">
          <div class="dag-node dag-node-success">
            <div class="node-icon">
              <img :src="resolveIcon(activeScenario.parallelTop)" :alt="activeScenario.parallelTop.title" />
            </div>
            <div class="node-body">
              <div class="node-title-row">
                <span class="node-title">{{ activeScenario.parallelTop.title }}</span>
                <span class="node-time">{{ activeScenario.parallelTop.duration }}</span>
              </div>
              <div class="node-sub">{{ activeScenario.parallelTop.subtitle }}</div>
            </div>
          </div>

          <div class="dag-node dag-node-success">
            <div class="node-icon">
              <img :src="resolveIcon(activeScenario.parallelBottom)" :alt="activeScenario.parallelBottom.title" />
            </div>
            <div class="node-body">
              <div class="node-title-row">
                <span class="node-title">{{ activeScenario.parallelBottom.title }}</span>
                <span class="node-time">{{ activeScenario.parallelBottom.duration }}</span>
              </div>
              <div class="node-sub">{{ activeScenario.parallelBottom.subtitle }}</div>
            </div>
          </div>
        </div>

        <svg class="dag-connectors" viewBox="0 0 40 128" fill="none" aria-hidden="true">
          <path d="M0 28 C 22 28, 20 64, 40 64" class="edge-success" />
          <path d="M0 100 C 22 100, 20 64, 40 64" class="edge-success" />
        </svg>

        <div class="dag-column dag-column-single">
          <div
            class="dag-node"
            :class="activeScenario.gate.status === 'approval' ? 'dag-node-approval' : 'dag-node-success'"
          >
            <div
              class="node-icon"
              :class="{ 'node-icon-approval': activeScenario.gate.badgeIcon === 'approval' }"
            >
              <ShieldCheck v-if="activeScenario.gate.badgeIcon === 'approval'" :size="18" />
              <img v-else :src="resolveIcon(activeScenario.gate)" :alt="activeScenario.gate.title" />
            </div>
            <div class="node-body">
              <div class="node-title-row">
                <span class="node-title">{{ activeScenario.gate.title }}</span>
                <span class="node-time">{{ activeScenario.gate.duration }}</span>
              </div>
              <div class="node-sub">{{ activeScenario.gate.subtitle }}</div>
            </div>
          </div>

          <div class="vertical-connector" aria-hidden="true" />

          <div class="dag-node dag-node-active">
            <div class="node-icon">
              <img :src="resolveIcon(activeScenario.finish)" :alt="activeScenario.finish.title" />
            </div>
            <div class="node-body">
              <div class="node-title-row">
                <span class="node-title">{{ activeScenario.finish.title }}</span>
                <span class="node-time node-time-active">{{ activeScenario.finish.duration }}</span>
              </div>
              <div class="node-sub">{{ activeScenario.finish.subtitle }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="canvas-footer">
      <span class="canvas-footer-label">MiniJinja 零配置输出引用</span>
      <code class="canvas-expr">{{ activeScenario.expression }}</code>
    </div>
  </div>
</template>

<style scoped>
.hero-canvas-card {
  border-radius: 16px;
  background: var(--tn-card-bg);
  border: 1px solid var(--tn-card-border);
  box-shadow: var(--tn-shadow-elevated);
  overflow: hidden;
}

.canvas-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  background: var(--vp-c-bg-alt);
  border-bottom: 1px solid var(--vp-c-divider);
}

.canvas-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.canvas-tab {
  padding: 5px 11px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-3);
  background: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.15s ease;
}

.canvas-tab:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.canvas-tab.active {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 24%, transparent);
}

.canvas-live {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--tn-badge-success-text);
  background: var(--tn-badge-success-bg);
  white-space: nowrap;
}

.canvas-stage {
  padding: 18px 16px 20px;
  background-color: var(--tn-canvas-bg);
  background-image: radial-gradient(var(--tn-canvas-dot) 1.1px, transparent 1.1px);
  background-size: 16px 16px;
}

.canvas-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 14px;
}

.meta-chip {
  font-size: 11.5px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 6px;
  color: var(--vp-c-text-2);
  background: var(--tn-card-bg);
  border: 1px solid var(--tn-card-border);
}

.meta-chip-subtle {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border-color: transparent;
}

.dag-flow {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 22px minmax(0, 1.06fr) 22px minmax(0, 1.04fr);
  align-items: center;
}

.dag-column {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dag-column-single {
  justify-content: center;
}

.dag-connectors {
  width: 22px;
  height: 124px;
}

.edge-success {
  stroke: #17b26a;
  stroke-width: 2;
  stroke-linecap: round;
}

.vertical-connector {
  width: 2px;
  height: 12px;
  margin: -4px auto;
  background: var(--vp-c-brand-2);
  border-radius: 2px;
}

.dag-node {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 11px;
  background: var(--tn-card-bg);
  border: 1px solid var(--tn-card-border);
  box-shadow: var(--tn-shadow-card);
}

.dag-node-active {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft), var(--tn-shadow-card);
}

.dag-node-approval {
  border-color: color-mix(in srgb, #f79009 42%, var(--tn-card-border));
}

.node-icon {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 7px;
  overflow: hidden;
  display: grid;
  place-items: center;
  background: var(--vp-c-bg-soft);
}

.node-icon img {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.node-icon-approval {
  background: var(--tn-badge-warning-bg);
  color: var(--tn-badge-warning-text);
}

.node-body {
  min-width: 0;
  flex: 1;
}

.node-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.node-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.node-time {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}

.node-time-active {
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.node-sub {
  margin-top: 2px;
  font-size: 11px;
  color: var(--vp-c-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.canvas-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 16px;
  background: var(--vp-c-bg-alt);
  border-top: 1px solid var(--vp-c-divider);
}

.canvas-footer-label {
  font-size: 12px;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}

.canvas-expr {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  padding: 3px 9px;
  border-radius: 7px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 640px) {
  .dag-flow {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .dag-connectors {
    display: none;
  }

  .canvas-footer {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
