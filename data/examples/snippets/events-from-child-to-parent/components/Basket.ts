import { computed, css, defineComponent, html, repeat, signal, type Signal } from 'thane';

type LineProps = { name: string; quantity: number; onQuantity: (quantity: number) => void; onRemove: () => void };

const BasketLine = defineComponent<LineProps>(({ props }) => {
  const less = () => props.onQuantity(props.quantity - 1);
  const more = () => props.onQuantity(props.quantity + 1);

  return {
    template: html`
      <span>${props.name}</span>
      <button class="quiet" aria-label="One less ${props.name}" disabled=${props.quantity === 1} @click=${less}>
        −
      </button>
      <output>${props.quantity}</output>
      <button class="quiet" aria-label="One more ${props.name}" @click=${more}>+</button>
      <button class="quiet" aria-label="Remove ${props.name}" @click=${props.onRemove()}>Remove</button>
    `,
    styles: css`
      :host {
        display: flex;
        gap: 10px;
        align-items: center;
        margin-bottom: 8px;
      }
      span {
        width: 70px;
      }
    `,
  };
});

type Line = { id: string; name: string; price: number; quantity: Signal<number> };

export const Basket = defineComponent(() => {
  const lines = signal<Line[]>([
    { id: 'assam', name: 'Assam', price: 7.5, quantity: signal(2) },
    { id: 'sencha', name: 'Sencha', price: 9, quantity: signal(1) },
  ]);
  const total = computed(() => lines().reduce((sum, line) => sum + line.price * line.quantity(), 0));

  return html`
    <section aria-label="Basket">
      ${repeat(
        lines(),
        (line) =>
          BasketLine({
            name: line.name,
            quantity: line.quantity(),
            onQuantity: (quantity) => line.quantity(Math.min(quantity, 6)),
            onRemove: () => lines(lines().filter((other) => other !== line)),
          }),
        { key: 'id', empty: html`<p>The basket is empty.</p>` },
      )}
    </section>
    <p>Total: <strong>€${total().toFixed(2)}</strong>, at most six tins of each.</p>
  `;
});
