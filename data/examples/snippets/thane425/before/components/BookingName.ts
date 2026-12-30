import { computed, defineComponent, html } from 'thane';
import { loadBooking, saveName } from '../services/Api.js';

export const BookingName = defineComponent(() => {
  const booking = computed(async () => loadBooking());

  const rename = (name: string) => {
    booking.optimistic((shown) => ({ ...shown, name }));
    void saveName(name);
  };

  return html`
    <p>Table ${booking()?.table} for <b>${booking()?.name}</b></p>
    <button @click=${rename('Nowak')}>Rename to Nowak</button> <button @click=${rename('?')}>Rename to “?”</button>
    <p role="alert">${booking.error()?.message}</p>
  `;
});
