import { defineComponent, html, signal, type Signal } from 'thane';

const Stepper = defineComponent<{ label: string; count: Signal<number> }>(
  ({ props }) => html`
    <p>
      <button class="quiet" aria-label="One less: ${props.label}" @click=${props.count(Math.max(0, props.count() - 1))}>
        -
      </button>
      ${props.count()}
      <button class="quiet" aria-label="One more: ${props.label}" @click=${props.count(props.count() + 1)}>+</button>
      ${props.label}
    </p>
  `,
);

const Bill = defineComponent<{ pence: number }>(
  ({ props }) => html`<p>To pay: <strong>£${(props.pence / 100).toFixed(2)}</strong></p>`,
);

export const CafeOrder = defineComponent(() => {
  const scones = signal(2);
  const coffees = signal(1);

  return html`
    ${Stepper({ label: 'Scone', count: scones })} ${Stepper({ label: 'Coffee', count: coffees })}
    ${Bill({ pence: scones() * 280 + coffees() * 320 })}
  `;
});
