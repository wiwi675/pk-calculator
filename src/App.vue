<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const resetHandler = ref<(() => void) | null>(null)

provide('registerReset', (fn: (() => void) | null) => {
  resetHandler.value = fn
})

watch(
  () => route.path,
  () => {
    resetHandler.value = null
  },
)

const isHome = computed(() => route.name === 'home')
const pageTitle = computed(() =>
  typeof route.meta.title === 'string' ? route.meta.title : 'PK 实验计算器',
)

const tabs = [
  { to: '/units', label: '单位', match: 'units' },
  { to: '/material', label: '用量', match: 'material' },
  { to: '/hed', label: '等效', match: 'hed' },
  { to: '/dose-volume', label: '体积', match: 'dose-volume' },
] as const
</script>

<template>
  <div class="shell">
    <header class="topbar" :class="{ home: isHome }">
      <router-link v-if="!isHome" to="/" class="back" aria-label="返回首页">
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12.5 4.5L7 10l5.5 5.5" />
        </svg>
        <span>首页</span>
      </router-link>

      <h1 class="topbar-title">{{ pageTitle }}</h1>

      <button
        v-if="!isHome && resetHandler"
        type="button"
        class="reset-btn"
        @click="resetHandler()"
      >
        重置
      </button>
      <span v-else-if="!isHome" class="spacer" />
    </header>

    <main class="page">
      <router-view />
    </main>

    <nav class="tabs" aria-label="计算器切换">
      <router-link
        v-for="tab in tabs"
        :key="tab.to"
        :to="tab.to"
        class="tab"
        :class="{ on: route.name === tab.match }"
      >
        <svg
          v-if="tab.match === 'units'"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M7 7h11M15 4l3 3-3 3M17 17H6M9 14l-3 3 3 3" />
        </svg>
        <svg
          v-else-if="tab.match === 'material'"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M9 3h6M10 3v5.2L5.2 16.5A2 2 0 0 0 6.9 19.5h10.2a2 2 0 0 0 1.7-3L14 8.2V3" />
          <path d="M7.5 14h9" />
        </svg>
        <svg
          v-else-if="tab.match === 'hed'"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M12 4v16M5 9h14M6 9l-2.5 5.5a3 3 0 0 0 5 0L6 9ZM18 9l-2.5 5.5a3 3 0 0 0 5 0L18 9Z" />
        </svg>
        <svg
          v-else
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3a2 2 0 0 1-2.8 0L4.7 18a2 2 0 0 1 0-2.8L15 5M9 11l4 4M5 19l-3 3M14 4l6 6" />
        </svg>
        <span>{{ tab.label }}</span>
      </router-link>
    </nav>
  </div>
</template>

<style scoped>
.shell {
  width: min(440px, 100%);
  margin: 0 auto;
  min-height: 100svh;
  background: var(--bg);
  position: relative;
}

@media (min-width: 520px) {
  .shell {
    box-shadow: 0 0 0 1px var(--line), 0 12px 32px rgba(15, 23, 42, 0.06);
  }
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  height: var(--topbar-h);
  padding: 0 14px;
  display: grid;
  grid-template-columns: 64px 1fr 64px;
  align-items: center;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--line);
}

.topbar.home {
  display: flex;
  justify-content: space-between;
  padding: 0 16px;
}

.topbar-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--ink);
  text-align: center;
  letter-spacing: -0.01em;
}

.topbar.home .topbar-title {
  text-align: left;
  font-size: 17px;
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 14px;
  color: var(--ink-2);
  padding: 6px 0;
}

.reset-btn {
  justify-self: end;
  border: 0;
  background: transparent;
  color: var(--ink-3);
  font-size: 13px;
  padding: 6px 2px;
}

.reset-btn:active {
  color: var(--accent);
}

.spacer {
  width: 64px;
}

.page {
  padding: 14px 14px calc(var(--tabbar-h) + var(--safe-bottom) + 24px);
}

.tabs {
  position: fixed;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: min(440px, 100%);
  height: calc(var(--tabbar-h) + var(--safe-bottom));
  padding-bottom: var(--safe-bottom);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(8px);
  border-top: 1px solid var(--line);
  z-index: 20;
}

.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font-size: 11px;
  font-weight: 500;
  color: var(--ink-3);
}

.tab.on {
  color: var(--accent);
  font-weight: 600;
}
</style>
