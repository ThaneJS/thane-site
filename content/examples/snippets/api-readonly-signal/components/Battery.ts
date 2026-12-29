import { computed, defineComponent, html, signal, type ReadonlySignal } from 'thane';

const Meter = defineComponent<{ label: string; percent: ReadonlySignal<number> }>(
  ({ props }) => html`
    <p>
      <meter min="0" max="100" value=${props.percent()} aria-label=${props.label}></meter>
      ${props.label}: ${props.percent()} %
    </p>
  `,
);

export const Battery = defineComponent(() => {
  const charge = signal(80);
  const range = computed(() => Math.round(charge() * 0.9));

  return html`
    ${Meter({ label: 'Charge', percent: charge })} ${Meter({ label: 'Range in the cold', percent: range })}
    <button @click=${charge(Math.max(0, charge() - 10))}>Drive</button>
  `;
});
