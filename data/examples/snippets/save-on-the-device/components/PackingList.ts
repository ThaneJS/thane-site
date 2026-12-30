import { defineComponent, html, repeat, signal } from 'thane';
import { pack, packing, unpack } from '../stores/Packing.js';

export const PackingList = defineComponent(() => {
  const thing = signal('');
  const add = () => {
    const name = thing().trim();
    if (name && !packing().includes(name)) pack(name);
    thing('');
  };

  return html`
    <form @submit.prevent=${add}>
      <label>Pack <input bind:value=${thing} /></label> <button>Add</button>
    </form>
    <ul>
      ${repeat(
        packing(),
        (name) => html`
          <li>${name} <button class="quiet" aria-label="Unpack ${name}" @click=${unpack(name)}>Unpack</button></li>
        `,
        { key: (name) => name, empty: html`<li>The bag is empty</li>` },
      )}
    </ul>
    <p>Reload the page: the list is still here.</p>
  `;
});
