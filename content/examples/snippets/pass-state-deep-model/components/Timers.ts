import { computed, defineComponent, html, signal } from 'thane';

const createSteep = (tea: string, first: number) => {
  const minutes = signal(first);
  return { tea, minutes, strength: computed(() => (minutes() < 3 ? 'light' : minutes() < 5 ? 'full' : 'bitter')) };
};
type Steep = ReturnType<typeof createSteep>;

const Minutes = defineComponent<{ steep: Steep }>(
  ({ props }) => html`
    <label>
      ${props.steep.tea}
      <input
        type="range"
        min="1"
        max="6"
        value=${props.steep.minutes()}
        @input=${(event) => props.steep.minutes(event.currentTarget.valueAsNumber)}
      />
    </label>
  `,
);

const Panel = defineComponent<{ steep: Steep }>(
  ({ props }) => html`
    <p> ${Minutes({ steep: props.steep })} ${props.steep.minutes()} min, ${props.steep.strength()} </p>
  `,
);

export const Timers = defineComponent(() => {
  const assam = createSteep('Assam', 4);
  const sencha = createSteep('Sencha', 1);

  return html`${Panel({ steep: assam })} ${Panel({ steep: sencha })}`;
});
