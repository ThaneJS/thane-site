import { computed, defineComponent, html, signal } from 'thane';

export const TeaBasket = defineComponent(() => {
  const teas = signal(['Assam']);
  const count = computed(() => teas().length);

  return html`
    <p class="count">${count()} in the basket</p>
    <button @click=${() => teas([...teas(), 'Sencha'])}>Add Sencha</button>
  `;
});
