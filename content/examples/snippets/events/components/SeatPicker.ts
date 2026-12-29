import { defineComponent, html, signal } from 'thane';

const FREE = 6;

export const SeatPicker = defineComponent(() => {
  const seats = signal(1);
  const held = signal('');

  const hold = () => {
    held(`${seats()} held on the 17:42 to Lyon`);
    seats(1);
  };

  return html`
    <h3 id="seats">Seats</h3>
    <p role="group" aria-labelledby="seats">
      <button disabled=${seats() === 1} @click=${seats(seats() - 1)}>Fewer</button> ${seats()}
      <button disabled=${seats() === FREE} @click=${seats(seats() + 1)}>More</button>
    </p>
    <p><button @click=${hold}>Hold them</button> <button @click=${() => held('')}>Let them go</button></p>
    <p role="status">${held()}</p>
  `;
});
