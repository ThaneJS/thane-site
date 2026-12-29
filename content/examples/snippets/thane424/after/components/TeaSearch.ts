import { computed, defineComponent, html, signal } from 'thane';
import { searchAddress } from '../services/Addresses.js';

export const TeaSearch = defineComponent(() => {
  const query = signal('e');
  const found = computed(async (signal) => {
    const response = await fetch(searchAddress(query()), { signal });
    return (await response.json()) as string[];
  });

  return html`
    <label for="query">Search the teas</label>
    <input id="query" type="search" bind:value=${query} />
    <p role="status">${found.error()?.message ?? found()?.join(', ')}</p>
  `;
});
