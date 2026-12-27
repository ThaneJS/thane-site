import { defineComponent, html } from 'thane';
import { Delay, delay } from './pieces.js';

export const Departures = defineComponent(() => {
  const controls = html`
    <button @click=${delay(delay() + 5)}>Five minutes more</button>
    <p>Applies to every train on this line.</p>
  `;

  return html`
    <p>10:04 to Hull, ${Delay}</p>
    <p>10:34 to Hull, ${Delay}</p>
    ${controls}
  `;
});
