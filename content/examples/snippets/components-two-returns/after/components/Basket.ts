import { defineComponent, html, signal, when } from 'thane';

export const Basket = defineComponent(() => {
  const items = signal<string[]>([]);

  return html`
    ${when(
      items().length === 0,
      html`<p>Your basket is empty.</p>`,
      html`<p>${items().length} items in your basket.</p>`,
    )}
  `;
});
