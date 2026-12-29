import { defineComponent, html, signal } from 'thane';

export const Basket = defineComponent(() => {
  const items = signal<string[]>([]);

  if (items().length === 0) return html`<p>Your basket is empty.</p>`;
  return html`<p>${items().length} items in your basket.</p>`;
});
