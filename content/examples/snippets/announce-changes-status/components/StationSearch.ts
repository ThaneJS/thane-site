import { computed, defineComponent, html, repeat, signal } from 'thane';

const stations = ['Bellville', 'Cape Town', 'Kalk Bay', 'Muizenberg', 'Salt River', 'Simon’s Town', 'Wynberg'];

export const StationSearch = defineComponent(() => {
  const text = signal('');
  const found = computed(() => stations.filter((name) => name.toLowerCase().includes(text().toLowerCase())));

  return html`
    <label for="station">Station</label> <input id="station" type="search" bind:value=${text} />
    <p role="status">${found().length} of ${stations.length} stations</p>
    <ul>
      ${repeat(found(), (name) => html`<li>${name}</li>`, { key: (name) => name })}
    </ul>
  `;
});
