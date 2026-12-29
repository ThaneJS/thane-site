import { computed, defineComponent, html, repeat, signal } from 'thane';

const stations = ['Aarhus', 'Bergen', 'Bodø', 'Copenhagen', 'Gothenburg', 'Malmö', 'Oslo', 'Trondheim'];

export const StationSearch = defineComponent(() => {
  const text = signal('b');
  const found = computed(() => stations.filter((name) => name.toLowerCase().includes(text().toLowerCase())));

  return html`
    <label for="station">Station</label>
    <input id="station" type="search" bind:value=${text} />
    <p>${found().length} of ${stations.length}</p>
    <ul>
      ${repeat(found(), (name) => html`<li>${name}</li>`, { key: (name) => name, empty: html`<li>No such station</li>` })}
    </ul>
  `;
});
