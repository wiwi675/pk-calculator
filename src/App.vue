<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const tabs = [
  { to: '/units', label: '单位', match: 'units' },
  { to: '/material', label: '用量', match: 'material' },
  { to: '/hed', label: '等效', match: 'hed' },
  { to: '/dose-volume', label: '体积', match: 'dose-volume' },
] as const
</script>

<template>
  <div class="shell">
    <header class="top">
      <router-link class="brand" to="/">实验前 PK</router-link>
      <p class="sub">给药前把数字算清楚</p>
    </header>
    <main class="page">
      <router-view />
    </main>
    <nav class="tabs" aria-label="计算器">
      <router-link
        v-for="tab in tabs"
        :key="tab.to"
        :to="tab.to"
        class="tab"
        :class="{ on: route.name === tab.match }"
      >
        {{ tab.label }}
      </router-link>
    </nav>
  </div>
</template>

<style scoped>
.shell {
  width: min(430px, 100%);
  margin: 0 auto;
  min-height: 100svh;
  background: var(--sheet);
  position: relative;
  box-shadow: 0 0 0 1px var(--line);
}

.shell::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 18px;
  width: 1.5px;
  background: var(--spine);
  pointer-events: none;
  z-index: 2;
}

.top {
  padding: 18px 20px 12px 36px;
  border-bottom: 1px solid var(--line);
}

.brand {
  display: inline-block;
  font-size: 22px;
  font-weight: 650;
  letter-spacing: 0.02em;
  color: var(--copper);
}

.sub {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--ink-soft);
}

.page {
  padding: 16px 16px 24px 36px;
  padding-bottom: calc(var(--tabbar-h) + var(--safe-bottom) + 32px);
}

.tabs {
  position: fixed;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: min(430px, 100%);
  height: calc(var(--tabbar-h) + var(--safe-bottom));
  padding-bottom: var(--safe-bottom);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: var(--white);
  border-top: 1px solid var(--line);
  z-index: 10;
}

.tab {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: var(--ink-soft);
}

.tab.on {
  color: var(--copper);
  font-weight: 650;
  box-shadow: inset 0 -2px 0 var(--copper);
}
</style>
