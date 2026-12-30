import { action, computed, defineComponent, html, repeat, when } from 'thane';
import { loadItems, savePacked, type Item } from '../services/Api.js';

export const PackingList = defineComponent(() => {
  const items = computed(async () => loadItems());

  const pack = action(async ({ id, packed }: Item) => {
    items.optimistic((list) => list.map((item) => (item.id === id ? { ...item, packed: !packed } : item)), { key: id });
    await savePacked(id, !packed);
  });

  return html`
    ${when(
      items,
      (list) => html`
        <ul>
          ${repeat(
            list,
            (item) => html`
              <li>
                <label><input type="checkbox" checked=${item.packed} @change=${pack(item)} /> ${item.name}</label>
              </li>
            `,
            { key: 'id' },
          )}
        </ul>
        <p>${list.filter((item) => item.packed).length} of ${list.length} packed ${pack.pending() ? '(saving)' : ''}</p>
      `,
      { loading: html`<p>Loading the list…</p>` },
    )}
    ${when(pack.error() ?? items.error(), (error) => html`<p role="alert">Not saved: ${error.message}.</p>`)}
  `;
});
