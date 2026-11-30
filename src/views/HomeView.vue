<script setup lang="ts">
import { SPECIES } from '../data/species'

const tools = [
  {
    to: '/units',
    name: '浓度单位换算',
    tag: 'µM ↔ ng/mL',
    desc: '按分子量在摩尔与质量浓度间互转',
    icon: 'units',
  },
  {
    to: '/material',
    name: '动物实验用药量',
    tag: '化合物估算',
    desc: '结合组数、天数、频次与盐型估算称量',
    icon: 'material',
  },
  {
    to: '/hed',
    name: '人等效剂量',
    tag: 'FDA Km / BSA',
    desc: '动物与人口径双向换算及 MRSD 参考',
    icon: 'hed',
  },
  {
    to: '/dose-volume',
    name: '给药体积与配制',
    tag: 'mL / 配制浓度',
    desc: '算单只注射体积，或按 mL/kg 反算浓度',
    icon: 'dose',
  },
] as const

const refSpecies = SPECIES.filter((s) =>
  ['mouse', 'rat', 'rabbit', 'cyno', 'beagle', 'minipig', 'human'].includes(s.id),
)
</script>

<template>
  <div>
    <section class="grid" aria-label="计算工具">
      <router-link v-for="t in tools" :key="t.to" :to="t.to" class="tile">
        <div class="tile-top">
          <span class="ico">
            <svg
              v-if="t.icon === 'units'"
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M7 7h11M15 4l3 3-3 3M17 17H6M9 14l-3 3 3 3" />
            </svg>
            <svg
              v-else-if="t.icon === 'material'"
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M9 3h6M10 3v5.2L5.2 16.5A2 2 0 0 0 6.9 19.5h10.2a2 2 0 0 0 1.7-3L14 8.2V3" />
              <path d="M7.5 14h9" />
            </svg>
            <svg
              v-else-if="t.icon === 'hed'"
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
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
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3a2 2 0 0 1-2.8 0L4.7 18a2 2 0 0 1 0-2.8L15 5M9 11l4 4M5 19l-3 3M14 4l6 6" />
            </svg>
          </span>
          <span class="tag">{{ t.tag }}</span>
        </div>
        <strong class="name">{{ t.name }}</strong>
        <p class="desc">{{ t.desc }}</p>
      </router-link>
    </section>

    <div class="group-label">
      <span>常用种属速查（FDA 2005）</span>
      <span>体表面积 Km</span>
    </div>
    <section class="card">
      <table class="ref-table">
        <thead>
          <tr>
            <th>种属</th>
            <th>常见体重</th>
            <th class="r">Km</th>
            <th class="r">HED 除数</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in refSpecies" :key="s.id">
            <td>{{ s.name }}</td>
            <td class="muted">{{ s.weightHint }}</td>
            <td class="r num">{{ s.km }}</td>
            <td class="r num">{{ s.id === 'human' ? '—' : s.hedDivisor }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <p class="foot">全部计算在本地浏览器完成，输入参数仅缓存在当前设备。</p>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 18px;
}

.tile {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 13px 12px 12px;
  display: flex;
  flex-direction: column;
  min-height: 124px;
  transition: border-color 0.15s ease, transform 0.1s ease;
}

.tile:active {
  border-color: var(--accent);
  transform: scale(0.99);
}

.tile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.ico {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: var(--accent-soft);
  color: var(--accent);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tag {
  font-size: 11px;
  color: var(--ink-3);
  font-weight: 500;
}

.name {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
  margin-bottom: 4px;
}

.desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--ink-3);
}

.ref-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.ref-table th,
.ref-table td {
  padding: 9px 12px;
  text-align: left;
  border-bottom: 1px solid var(--line);
}

.ref-table tbody tr:last-child td {
  border-bottom: 0;
}

.ref-table th {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--ink-3);
  background: var(--surface-subtle);
}

.ref-table .muted {
  color: var(--ink-2);
  font-size: 12.5px;
}

.ref-table .r {
  text-align: right;
}

.foot {
  margin: 12px 2px 0;
  font-size: 11.5px;
  color: var(--ink-3);
  text-align: center;
}
</style>
