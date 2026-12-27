import { defineComponent, html, signal, type Signal } from 'thane';

const Stepper = defineComponent<{ label: string; count: Signal<number> }>(
  ({ props }) => html`
    <p>
      <button aria-label="Fewer: ${props.label}" @click=${props.count(Math.max(0, props.count() - 1))}>−</button>
      ${props.label}: ${props.count()}
      <button aria-label="More: ${props.label}" @click=${props.count(props.count() + 1)}>+</button>
    </p>
  `,
);

export const Booking = defineComponent(() => {
  const adults = signal(2);
  const children = signal(1);

  return html`
    ${Stepper({ label: 'Adults', count: adults })} ${Stepper({ label: 'Children', count: children })}
    <p>A table for ${adults() + children()}</p>
  `;
});
