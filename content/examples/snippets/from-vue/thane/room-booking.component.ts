import { computed, defineComponent, html, repeat, signal, when } from 'thane';

const rooms = [
  { id: 'garden', name: 'Garden room', price: 95 },
  { id: 'tower', name: 'Tower room', price: 140 },
];

export const RoomBooking = defineComponent(() => {
  const roomId = signal('garden');
  const nights = signal('2');
  const breakfast = signal(false);

  const price = computed(() => {
    const room = rooms.find((one) => one.id === roomId())!;
    return Number(nights()) * (room.price + (breakfast() ? 12 : 0));
  });

  return html`
    <label for="room">Room</label>
    <select id="room" bind:value=${roomId}>
      ${repeat(rooms, (room) => html`<option value=${room.id}>${room.name}</option>`)}
    </select>
    <label for="nights">Nights</label>
    <input id="nights" type="number" min="1" bind:value=${nights} />
    <p>
      <input id="breakfast" type="checkbox" bind:checked=${breakfast} />
      <label for="breakfast">Breakfast, £12 a day</label>
    </p>
    ${when(Number(nights()) > 3, html`<p role="status">The boat trip is free from four nights.</p>`)}
    <p>£${price()} in all</p>
  `;
});
