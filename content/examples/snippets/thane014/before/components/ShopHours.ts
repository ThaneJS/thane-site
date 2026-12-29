import { defineComponent, html, signal, when } from 'thane';

export const ShopHours = defineComponent(() => {
  const shown = signal(false);

  return html`
    <button aria-expanded=${shown()} @click=${shown(!shown())}>Opening hours</button>
    ${when(shown(), () => html`<p>Monday to Saturday, 9:00 to 18:00.</p>`)}
  `;
});
