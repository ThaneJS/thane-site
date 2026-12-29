import { defineComponent, html } from 'thane';
import { inDialog } from '../services/InDialog.js';

const PlotDetails = defineComponent<{ plot: number; holder: string }>(
  ({ props }) => html`
    <h2>Plot ${props.plot}</h2>
    <p>Held by ${props.holder} until October.</p>
    <form method="dialog"><button>Close</button></form>
  `,
);

const WaterRules = defineComponent(
  () => html`
    <h2>Water</h2>
    <p>Hoses until ten in the morning, cans at any time.</p>
    <form method="dialog"><button>Close</button></form>
  `,
);

export const Allotment = defineComponent(
  () => html`
    <h1>Allotments</h1>
    <p>Plot 12 <button @click=${inDialog(PlotDetails, { plot: 12, holder: 'Mrs Okafor' })}>Who has it?</button></p>
    <p>Hoses and cans <button @click=${inDialog(WaterRules, {})}>The rules</button></p>
  `,
);
