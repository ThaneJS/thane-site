import { defineComponent, html, signal } from 'thane';

export const TableBooking = defineComponent(() => {
  const booked = signal(false);

  if (booked()) return html`<p>Table 4 is yours at 19:30.</p>`;
  return html`<p>Table 4 is free at 19:30.</p> <button @click=${booked(true)}>Book it</button>`;
});
