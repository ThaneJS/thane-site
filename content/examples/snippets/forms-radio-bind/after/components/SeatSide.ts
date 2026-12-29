import { defineComponent, html, signal } from 'thane';

export const SeatSide = defineComponent(() => {
  const seat = signal<'aisle' | 'window'>('aisle');

  return html`
    <fieldset>
      <legend>Seat</legend>
      <label><input type="radio" name="seat" checked=${seat() === 'aisle'} @change=${seat('aisle')} /> Aisle</label>
      <label><input type="radio" name="seat" checked=${seat() === 'window'} @change=${seat('window')} /> Window</label>
    </fieldset>
    <p>${seat() === 'aisle' ? 'On the aisle' : 'By the window'}</p>
  `;
});
