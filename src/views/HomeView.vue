<script setup lang="ts">
const tools = [
  {
    to: '/units',
    name: '单位换算',
    desc: 'µM 和 ng/mL 对着分子量互转',
  },
  {
    to: '/material',
    name: '动物用药量',
    desc: '按剂量、只数和天数估要称多少化合物',
  },
  {
    to: '/hed',
    name: '人等效剂量',
    desc: '按 FDA 体表面积把动物剂量粗换成人口径',
  },
  {
    to: '/dose-volume',
    name: '给药体积',
    desc: '已知制剂浓度时，单只该打多少毫升',
  },
]
</script>

<template>
  <div>
    <p class="lead">给动物试验做准备时常用的四个估算。点进去填数字，结果会跟着变。</p>
    <nav class="list">
      <router-link v-for="t in tools" :key="t.to" :to="t.to" class="item">
        <strong>{{ t.name }}</strong>
        <span>{{ t.desc }}</span>
      </router-link>
    </nav>
  </div>
</template>

<style scoped>
.lead {
  margin: 0 0 16px;
  font-size: 15px;
  color: var(--ink);
}

.list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--line);
}

.item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 0;
  border-bottom: 1px solid var(--line);
}

.item strong {
  font-size: 17px;
  font-weight: 650;
  color: var(--copper);
}

.item span {
  font-size: 13px;
  color: var(--ink-soft);
}
</style>
