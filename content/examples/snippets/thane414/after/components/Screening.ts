import { defineComponent, html, signal } from 'thane';

export const Screening = defineComponent(() => {
  const seats = signal(3);

  return html`
    <p>Playtime, 19:30: ${seats()} seats left</p>
    <button @click=${seats(seats() - 1)} disabled=${seats() === 0}>Book a seat</button>
  `;
});
