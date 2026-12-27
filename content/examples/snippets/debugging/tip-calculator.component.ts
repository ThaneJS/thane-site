import { computed, defineComponent, effect, html, signal } from 'thane';

/** Prints a value when the page starts, and each time that it changes */
const log = (name: string, read: () => unknown) => effect(() => console.log(name, read()));

export const TipCalculator = defineComponent(() => {
  const bill = signal(48);
  const people = signal(2);
  const tip = computed(() => Math.round(bill() * 0.125));
  const each = computed(() => (bill() + tip()) / people());

  log('tip', tip);
  log('each', each);

  return html`
    <p>£${bill()} and a tip of £${tip()}: <b>£${each().toFixed(2)}</b> for each of ${people()}</p>
    <button @click=${people(people() + 1)}>Add a person</button> <button @click=${bill(bill() + 12)}>Add a dish</button>
  `;
});
