<script lang="ts">
  import { fetchSeeds } from './api';

  let query = $state('');
  const loading = fetchSeeds();
</script>

<label for="seed-search">Find a seed</label>
<input id="seed-search" type="search" bind:value={query} />

{#await loading}
  <p>Loading the seeds</p>
{:then seeds}
  {const shown = $derived(seeds.filter((seed) => seed.name.toLowerCase().includes(query.toLowerCase())))}
  {const total = $derived(shown.reduce((sum, seed) => sum + seed.price, 0))}
  <ul>
    {#each shown as seed (seed.id)}
      <li>{seed.name}: £{seed.price.toFixed(2)}</li>
    {/each}
  </ul>
  <p>{shown.length} packets, £{total.toFixed(2)} in all</p>
{:catch}
  <p role="alert">The seeds did not load.</p>
{/await}
