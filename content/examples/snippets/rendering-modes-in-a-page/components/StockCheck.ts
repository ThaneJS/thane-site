import { defineComponent, html, signal } from 'thane';

export const StockCheck = defineComponent<{ sku: string; left: number }>(({ props }) => {
  const reserved = signal(0);

  return html`
    <p>${props.left - reserved()} left of ${props.sku}</p>
    <button disabled=${reserved() === props.left} @click=${reserved(reserved() + 1)}>Reserve one</button>
  `;
});
