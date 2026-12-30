import { defineComponent, html, signal, when } from 'thane';

export const ShopDoor = defineComponent(() => {
  const open = signal(true);

  return html`
    ${when(open(), html`<p>Come in, we are open.</p>`, html`<p>Closed. Back at <b>9:00</b>.</p>`)}
    <button @click=${open(!open())}>Turn the sign</button>
  `;
});
