import { batch, defineComponent, html, repeat, signal } from 'thane';

export const RoomBooking = defineComponent(() => {
  const who = signal('');
  const day = signal('');
  const bookings = signal(['Priya, 2027-01-12']);

  const book = () => {
    batch(() => {
      bookings([...bookings(), `${who()}, ${day()}`]);
      who('');
      day('');
    });
  };

  return html`
    <form @submit.prevent=${book}>
      <p><label for="who">Who</label> <input id="who" required maxlength="30" bind:value=${who} /></p>
      <p><label for="day">Day</label> <input id="day" type="date" required bind:value=${day} /></p>
      <button>Book the room</button>
    </form>
    <h3>Booked</h3>
    <ul>
      ${repeat(bookings(), (booking) => html`<li>${booking}</li>`)}
    </ul>
  `;
});
