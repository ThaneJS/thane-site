import { defineComponent, html, signal, when } from 'thane';

export const ShopDoor = defineComponent(() => {
  const open = signal(true);

  return html`
    <button @click=${open(!open())}>Turn the sign</button>
    ${when(open(), html`<p>Come in, we are open.</p>`, html`<p>Closed until nine.</p>`)}
  `;
});
