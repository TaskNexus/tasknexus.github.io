<script setup lang="ts">
import { computed, ref } from 'vue';
import { useData } from 'vitepress';
import { ArrowUpRight, Search } from 'lucide-vue-next';
import { OFFICIAL_PLUGINS, type PluginCategory } from '../data/plugins';

type FilterKey = 'all' | 'registry' | PluginCategory;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: '全部插件' },
  { key: 'registry', label: '已上架官方源' },
  { key: 'ai', label: 'AI 与智能体' },
  { key: 'devops', label: 'DevOps 运维' },
  { key: 'collaboration', label: '协作与存储' },
  { key: 'ai-vendor', label: 'AI CLI 厂商' },
];

const { isDark } = useData();
const selectedFilter = ref<FilterKey>('all');
const keyword = ref('');

const filteredPlugins = computed(() => {
  const normalizedKeyword = keyword.value.trim().toLowerCase();
  return OFFICIAL_PLUGINS.filter((plugin) => {
    const matchesFilter =
      selectedFilter.value === 'all' ||
      (selectedFilter.value === 'registry' ? plugin.inRegistry : plugin.category === selectedFilter.value);
    if (!matchesFilter) {
      return false;
    }
    if (!normalizedKeyword) {
      return true;
    }
    const searchable = [plugin.name, plugin.id, plugin.summary, ...plugin.tags].join(' ').toLowerCase();
    return searchable.includes(normalizedKeyword);
  });
});

function countForFilter(filterKey: FilterKey): number {
  if (filterKey === 'all') {
    return OFFICIAL_PLUGINS.length;
  }
  if (filterKey === 'registry') {
    return OFFICIAL_PLUGINS.filter((plugin) => plugin.inRegistry).length;
  }
  return OFFICIAL_PLUGINS.filter((plugin) => plugin.category === filterKey).length;
}
</script>

<template>
  <div class="catalog-wrap">
    <div class="catalog-toolbar">
      <div class="filter-group">
        <button
          v-for="filter in FILTERS"
          :key="filter.key"
          type="button"
          class="filter-pill"
          :class="{ active: selectedFilter === filter.key }"
          @click="selectedFilter = filter.key"
        >
          <span>{{ filter.label }}</span>
          <span class="filter-count">{{ countForFilter(filter.key) }}</span>
        </button>
      </div>

      <label class="search-box">
        <Search :size="15" />
        <input
          v-model="keyword"
          type="search"
          placeholder="搜索插件名称、ID 或标签..."
          aria-label="搜索官方开源插件"
        />
      </label>
    </div>

    <div v-if="filteredPlugins.length === 0" class="empty-state">
      未找到匹配“{{ keyword }}”的插件，请尝试其他关键词或切换分类。
    </div>

    <div v-else class="catalog-grid">
      <a
        v-for="plugin in filteredPlugins"
        :key="plugin.id"
        :href="plugin.repoUrl"
        target="_blank"
        rel="noreferrer"
        class="catalog-card"
      >
        <div class="card-head">
          <img
            :src="isDark ? plugin.iconDark : plugin.icon"
            :alt="plugin.name"
            class="card-icon"
          />
          <div class="card-title-block">
            <div class="card-title-row">
              <span class="card-name">{{ plugin.name }}</span>
              <span
                class="card-badge"
                :class="plugin.inRegistry ? 'badge-registry' : 'badge-repo'"
              >
                {{ plugin.inRegistry ? `v${plugin.version}` : plugin.version }}
              </span>
            </div>
            <span class="card-id">{{ plugin.id }} · {{ plugin.categoryLabel }}</span>
          </div>
          <ArrowUpRight :size="15" class="card-arrow" />
        </div>

        <p class="card-summary">{{ plugin.summary }}</p>

        <div class="card-tags">
          <span v-for="tag in plugin.tags" :key="tag" class="card-tag">{{ tag }}</span>
        </div>
      </a>
    </div>
  </div>
</template>

<style scoped>
.catalog-wrap {
  margin: 24px 0 32px;
}

.catalog-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.filter-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.filter-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.14s ease;
}

.filter-pill:hover {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-border);
}

.filter-pill.active {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 26%, transparent);
}

.filter-count {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  opacity: 0.78;
}

.search-box {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  height: 36px;
  min-width: 240px;
  border-radius: 10px;
  background: var(--tn-card-bg);
  border: 1px solid var(--vp-c-border);
  color: var(--vp-c-text-3);
}

.search-box input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: var(--vp-c-text-1);
}

.empty-state {
  padding: 36px 20px;
  text-align: center;
  border-radius: 14px;
  border: 1px dashed var(--vp-c-border);
  color: var(--vp-c-text-3);
  font-size: 14px;
}

.catalog-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.catalog-card {
  display: flex;
  flex-direction: column;
  padding: 16px;
  border-radius: 14px;
  background: var(--tn-card-bg);
  border: 1px solid var(--tn-card-border);
  text-decoration: none;
  transition: border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
}

.catalog-card:hover {
  transform: translateY(-1px);
  border-color: var(--tn-card-border-hover);
  box-shadow: var(--tn-shadow-card);
}

.card-head {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 10px;
}

.card-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  flex-shrink: 0;
}

.card-title-block {
  min-width: 0;
  flex: 1;
}

.card-title-row {
  display: flex;
  align-items: center;
  gap: 7px;
}

.card-name {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.card-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 999px;
}

.badge-registry {
  color: var(--tn-badge-success-text);
  background: var(--tn-badge-success-bg);
}

.badge-repo {
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg-soft);
}

.card-id {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.card-arrow {
  color: var(--vp-c-text-3);
  flex-shrink: 0;
}

.card-summary {
  margin: 0 0 12px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  flex: 1;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.card-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg-soft);
}

@media (max-width: 768px) {
  .catalog-grid {
    grid-template-columns: 1fr;
  }

  .search-box {
    width: 100%;
  }
}
</style>
