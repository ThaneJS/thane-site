import { computed, defineComponent, html, repeat, signal } from 'thane';

export const PackingList = defineComponent(() => {
  const names = signal(['Passport', 'Raincoat']);
  const items = computed(() => names().map((name) => ({ name, packed: signal(false) })));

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
    <button @click=${names([...names(), `Book ${names().length - 1}`])}>Add a book</button>
  `;
});
