import { defineComponent, html, repeat, signal } from 'thane';

export const ShoppingList = defineComponent(() => {
  const teas = signal(['Assam', 'Sencha']);
  const add = (tea: string) => teas([...teas(), tea]);

  return html`
    <ul>
      ${repeat(teas(), (tea) => html`<li>${tea}</li>`)}
    </ul>
    <button @click=${add('Oolong')}>Add Oolong</button>
  `;
});
