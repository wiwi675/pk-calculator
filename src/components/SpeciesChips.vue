<script setup lang="ts">
import type { Species, SpeciesId } from '../data/species'

defineProps<{
  options: Species[]
}>()

const model = defineModel<SpeciesId>({ required: true })
</script>

<template>
  <div class="chips" role="group" aria-label="种属">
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
  gap: 8px;
}

.chip {
  border: 1px solid var(--line);
  background: var(--chip);
  color: var(--ink);
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 13px;
  min-height: 36px;
}

.chip.on {
  background: var(--copper);
  border-color: var(--copper);
  color: var(--white);
}
</style>
