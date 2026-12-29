import { computed, defineComponent, html, repeat, signal } from 'thane';
import { searchOneOf } from 'thane/router';

const sort = searchOneOf(['name', 'length'], 'name');
const rivers = [
  { name: 'Tamar', length: 98 },
  { name: 'Severn', length: 354 },
  { name: 'Wye', length: 250 },
];

export const SortOrder = defineComponent(() => {
  const raw = signal('length');
  const order = computed(() => sort(raw()));
  const sorted = computed(() =>
    rivers.toSorted((a, b) => (order() === 'length' ? b.length - a.length : a.name.localeCompare(b.name))),
  );

  return html`
    <p><label for="sort">/rivers?sort=</label> <input id="sort" bind:value=${raw} /></p>
    <p>Sorted by <strong>${order()}</strong>:</p>
    <ol>
      ${repeat(sorted(), (river) => html`<li>${river.name}, ${river.length} km</li>`, { key: 'name' })}
    </ol>
  `;
});
