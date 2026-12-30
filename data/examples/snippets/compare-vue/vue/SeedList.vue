<script setup lang="ts">
import { computed, ref } from 'vue';
import { fetchSeeds, type Seed } from './api';

const query = ref('');
const seeds = ref<Seed[]>();
const failed = ref(false);

fetchSeeds()
  .then((loaded) => (seeds.value = loaded))
  .catch(() => (failed.value = true));

const shown = computed(() =>
  (seeds.value ?? []).filter((seed) => seed.name.toLowerCase().includes(query.value.toLowerCase())),
);
const total = computed(() => shown.value.reduce((sum, seed) => sum + seed.price, 0));
</script>

<template>
  <label for="seed-search">Find a seed</label>
  <input id="seed-search" v-model="query" type="search" />
  <p v-if="failed" role="alert">The seeds did not load.</p>
  <p v-else-if="!seeds">Loading the seeds</p>
  <template v-else>
    <ul>
      <li v-for="seed in shown" :key="seed.id">{{ seed.name }}: £{{ seed.price.toFixed(2) }}</li>
    </ul>
    <p>{{ shown.length }} packets, £{{ total.toFixed(2) }} in all</p>
  </template>
</template>
