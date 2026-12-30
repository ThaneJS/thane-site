import { defineComponent, html, signal } from 'thane';

export const StockBadge = defineComponent<{ left: number }>(
  ({ props }) => html`<strong>${props.left > 0 ? `${props.left} left` : 'Sold out'}</strong>`,
);

export const TeaOffer = defineComponent(() => {
  const left = signal(3);

  return html`
    <p>Assam, 100 g: ${StockBadge({ left: left() })}</p>
    <button @click=${left(left() - 1)} disabled=${left() === 0}>Buy one</button>
  `;
});
