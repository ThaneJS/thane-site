import { defineComponent, html, signal } from 'thane';

export const TeaBasket = defineComponent(() => {
  const teas = signal(['Assam']);
  const count = teas().length;

  return html`
    <p className="count">${count} in the basket</p>
    <button @click=${() => teas().push('Sencha')}>Add Sencha</button>
  `;
});
