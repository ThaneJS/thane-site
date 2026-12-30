import { defineComponent, html, signal, when } from 'thane';

export const ShopSign = defineComponent(() => {
  const open = signal(true);
  return html`
    <button @click=${open(!open())}>Turn the sign</button>
    ${when(open(), html`<p>Open until six</p>`, html`<p>Closed</p>`)}
  `;
});
