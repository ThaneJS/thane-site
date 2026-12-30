import { defineComponent, html, when } from 'thane';
import { cents, hours, paidUntil, pay } from '../stores/Parking.js';

export const ParkingMeter = defineComponent(
  () => html`
    <p role="group" aria-label="Hours">
      <button disabled=${hours() === 1} @click=${hours(hours() - 1)}>Less</button> ${hours()} h
      <button @click=${hours(hours() + 1)}>More</button>
    </p>
    <button disabled=${pay.pending()} @click=${pay()}>Pay €${(cents() / 100).toFixed(2)}</button>
    ${when(pay.error(), (error) => html`<p role="alert">${error.message}</p>`)}
    ${when(paidUntil(), html`<p role="status">Paid until ${paidUntil()}</p>`)}
  `,
);
