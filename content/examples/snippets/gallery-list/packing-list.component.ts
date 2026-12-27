import { defineComponent, html, repeat, signal } from 'thane';

let lastId = 2;

export const PackingList = defineComponent(() => {
  const things = signal([
    { id: 1, name: 'Tent' },
    { id: 2, name: 'Head torch' },
  ]);
  const name = signal('');

  const add = () => {
    if (!name().trim()) return;
    lastId += 1;
    things([...things(), { id: lastId, name: name().trim() }]);
    name('');
  };
  const remove = (id: number) => things(things().filter((thing) => thing.id !== id));

  return html`
    <form @submit.prevent=${add}>
      <label>What to pack <input bind:value=${name} /></label>
      <button>Add</button>
    </form>
    <ul>
      ${repeat(
        things(),
        (thing) => html`
          <li>
            ${thing.name}
            <button class="quiet" aria-label="Remove ${thing.name}" @click=${remove(thing.id)}>Remove</button>
          </li>
        `,
        { key: 'id', empty: html`<li>The bag is empty.</li>` },
      )}
    </ul>
  `;
});
