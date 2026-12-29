import { defineComponent, html, repeat, signal } from 'thane';

export const PackingList = defineComponent(() => {
  const toPack = (name: string) => ({ name, packed: signal(false) });
  const items = signal([toPack('Passport'), toPack('Raincoat')]);

  return html`
    <ul>
      ${repeat(
        items(),
        (item) =>
          html`<li
            ><label><input type="checkbox" bind:checked=${item.packed} /> ${item.name}</label></li
          >`,
        { key: 'name' },
      )}
    </ul>
    <button @click=${items([...items(), toPack(`Book ${items().length - 1}`)])}>Add a book</button>
  `;
});
