import { action, defineComponent, html, when } from 'thane';
import { cancelBooking } from '../services/Api.js';

export const CancelBooking = defineComponent(() => {
  const cancel = action(async () => {
    await cancelBooking('R-77');
  });

  return html`
    <button disabled=${cancel.pending()} @click=${cancel()}>Cancel the booking</button>
    ${when(cancel.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `;
});
