<script setup lang="ts">
import type { Species, SpeciesId } from '../data/species'

defineProps<{
  options: Species[]
}>()

const model = defineModel<SpeciesId>({ required: true })
</script>

<template>
  <div class="chips" role="group" aria-label="实验种属">
    <button
      v-for="s in options"
      :key="s.id"
      type="button"
      class="chip"
      :class="{ on: model === s.id }"
      @click="model = s.id"
    >
      {{ s.name }}
    </button>
  </div>
</template>

<style scoped>
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink-2);
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  transition: border-color 0.12s ease, background-color 0.12s ease, color 0.12s ease;
}

.chip.on {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
  font-weight: 600;
}
</style>
