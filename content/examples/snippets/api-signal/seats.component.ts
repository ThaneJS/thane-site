import { defineComponent, html, signal } from 'thane';

export const Seats = defineComponent(() => {
  const seats = signal(2);

  return html`
    <p>
      <button @click=${seats(seats() - 1)} disabled=${seats() === 1}>Fewer</button>
      ${seats()} ${seats() === 1 ? 'seat' : 'seats'} in row F
      <button @click=${seats(seats() + 1)} disabled=${seats() === 8}>More</button>
    </p>
  `;
});
