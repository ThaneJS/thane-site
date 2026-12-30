import { defineComponent, html, signal } from 'thane';

export const SeatSide = defineComponent(() => {
  const aisle = signal(true);
  const side = signal(false);

  return html`
    <fieldset>
      <legend>Seat</legend>
      <label><input type="radio" name="seat" bind:checked=${aisle} /> Aisle</label>
      <label><input type="radio" name="seat" bind:checked=${side} /> Window</label>
    </fieldset>
    <p>${aisle() ? 'On the aisle' : 'By the window'}</p>
  `;
});
