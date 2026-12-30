import { computed, css, defineComponent, html, signal } from 'thane';

type StockProps = { left: number; low?: number; unit?: string; note?: string };

export const StockBadge = defineComponent<StockProps>(({ props }) => {
  const low = computed(() => props.low ?? 5);
  const isLow = () => props.left <= low();

  return html`
    <span class:low=${isLow()}>${props.left} ${props.unit ?? 'tins'}</span>
    (${props.note ?? (isLow() ? `reorder at ${low()}` : 'in stock')})
  `;
});

export const Shelf = defineComponent(() => {
  const sencha = signal(7);

  return {
    template: html`
      <ul>
        <li>Sencha: ${StockBadge({ left: sencha() })}</li>
        <li>Rooibos: ${StockBadge({ left: 3, note: 'back on Friday' })}</li>
        <li>Matcha: ${StockBadge({ left: 18, low: 20, unit: 'sachets' })}</li>
      </ul>
      <button @click=${sencha(sencha() - 1)} disabled=${sencha() === 0}>Sell a tin of sencha</button>
    `,
    styles: css`
      .low {
        color: var(--bad);
      }
    `,
  };
});
