import { defineComponent, html, mount, repeat, signal } from 'thane';
import { PriceLabel } from './price-label.component.js';

/** What the label shows for a price, read from a label of its own */
const labelOf = (pence: number): string => {
  const handle = mount(PriceLabel, { target: document.createElement('div'), props: { pence } });
  const text = handle.root.textContent.trim();
  handle.destroy();
  return text;
};

const checks = [
  { pence: 1250, expected: '£12.50' },
  { pence: 80, expected: '80p' },
  { pence: 0, expected: 'Free' },
];

export const PriceChecks = defineComponent(() => {
  const results = signal<{ pence: number; line: string }[]>([]);
  const run = () =>
    results(
      checks.map(({ pence, expected }) => {
        const shown = labelOf(pence);
        return { pence, line: `${shown === expected ? 'Passed' : 'Failed'}: ${pence} shows ${shown}` };
      }),
    );

  return html`
    <button @click=${run}>Run the checks</button>
    <ul role="status">
      ${repeat(results(), (result) => html`<li>${result.line}</li>`, { key: 'pence' })}
    </ul>
  `;
});
