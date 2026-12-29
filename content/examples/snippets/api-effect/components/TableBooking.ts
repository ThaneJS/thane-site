import { defineComponent, effect, html, signal } from 'thane';

export const TableBooking = defineComponent(() => {
  const guests = signal(2);
  const hour = signal(19);

  effect(() => console.log(`Table for ${guests()} at ${hour()}:00`));

  return html`
    <p>
      ${guests()} guests <button @click=${guests(guests() + 1)}>One more</button> at ${hour()}:00
      <button @click=${hour(hour() + 1)} disabled=${hour() === 22}>An hour later</button>
    </p>
  `;
});
