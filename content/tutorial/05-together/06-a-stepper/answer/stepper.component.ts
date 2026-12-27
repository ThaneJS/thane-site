import { defineComponent, html, type Signal } from 'thane';

export const Stepper = defineComponent<{ value: Signal<number> }>(
  ({ props }) => html`
    <button disabled=${props.value() === 1} @click=${props.value(props.value() - 1)}>One fewer</button>
    <button @click=${props.value(props.value() + 1)}>One more</button>
  `,
);
