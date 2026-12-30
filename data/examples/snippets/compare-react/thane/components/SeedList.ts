import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { fetchSeeds } from '../services/Api.js';

export const SeedList = defineComponent(() => {
  const query = signal('');
  const seeds = computed(async (signal) => fetchSeeds(signal));
  const shown = computed(() =>
    (seeds() ?? []).filter((seed) => seed.name.toLowerCase().includes(query().toLowerCase())),
  );
  const total = computed(() => shown().reduce((sum, seed) => sum + seed.price, 0));

  return html`
    <label for="seed-search">Find a seed</label>
    <input id="seed-search" type="search" bind:value=${query} />
    ${when(
      seeds,
      html`
        <ul>
          ${repeat(shown(), (seed) => html`<li>${seed.name}: £${seed.price.toFixed(2)}</li>`, { key: 'id' })}
        </ul>
        <p>${shown().length} packets, £${total().toFixed(2)} in all</p>
      `,
      {
        loading: html`<p>Loading the seeds</p>`,
        failed: html`<p role="alert">The seeds did not load.</p>`,
      },
    )}
  `;
});
