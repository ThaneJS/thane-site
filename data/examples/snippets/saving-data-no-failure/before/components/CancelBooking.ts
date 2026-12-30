import { action, defineComponent, html } from 'thane';
import { cancelBooking } from '../services/Api.js';

export const CancelBooking = defineComponent(() => {
  const cancel = action(async () => {
    await cancelBooking('R-77');
  });

  return html`<button disabled=${cancel.pending()} @click=${cancel()}>Cancel the booking</button>`;
});
