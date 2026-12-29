import { defineComponent, html, signal, when } from 'thane';

export const TableBooking = defineComponent(() => {
  const booked = signal(false);

  return html`${when(
    booked(),
    html`<p>Table 4 is yours at 19:30.</p>`,
    html`<p>Table 4 is free at 19:30.</p> <button @click=${booked(true)}>Book it</button>`,
  )}`;
});
