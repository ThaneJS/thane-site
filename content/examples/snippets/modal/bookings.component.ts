import { defineComponent, html, ref, repeat, signal, when } from 'thane';
import { ModalDialog } from './modal-dialog.component.js';

type Booking = { id: number; room: string; time: string };

export const Bookings = defineComponent(() => {
  const bookings = signal<Booking[]>([
    { id: 1, room: 'Harbour room', time: 'Monday, 10:00' },
    { id: 2, room: 'Attic', time: 'Tuesday, 14:30' },
  ]);
  const cancelling = signal<Booking | null>(null);
  const heading = ref<HTMLHeadingElement>();
  const answer = (confirmed: boolean) => {
    if (confirmed) {
      bookings(bookings().filter((booking) => booking.id !== cancelling()?.id));
      heading.el.focus(); // the button that had the focus went with its row
    }
    cancelling(null);
  };

  return html`
    <h2 ${heading} tabindex="-1">Your rooms</h2>
    <ul>
      ${repeat(
        bookings(),
        (booking) => html`
          <li>
            ${booking.room}, ${booking.time}
            <button class="quiet" aria-label="Cancel ${booking.room}" @click=${cancelling(booking)}>Cancel</button>
          </li>
        `,
        { key: 'id', empty: html`<li>No rooms booked</li>` },
      )}
    </ul>
    ${when(
      cancelling(),
      (booking) => html`
        ${ModalDialog({
          heading: `Cancel the ${booking.room}?`,
          body: html`<p>${booking.time} goes back to everyone else.</p>`,
          confirm: 'Cancel the booking',
          onClose: answer,
        })}
      `,
    )}
  `;
});
