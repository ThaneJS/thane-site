import { defineComponent, html, signal, when } from 'thane';

export const Newsletter = defineComponent<{ shop: string }>(({ props }) => {
  const open = signal(false);

  return html`
    <button aria-expanded=${open()} @click=${open(!open())}>News from ${props.shop}</button>
    ${when(open(), html`<p>We write four times a year.</p>`)}
  `;
});
