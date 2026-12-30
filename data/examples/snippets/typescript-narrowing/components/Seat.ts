import { defineComponent, html, repeat, signal, when } from 'thane';

type Passenger = { name: string; seat: string; meal?: string };

const passengers: Passenger[] = [
  { name: 'H. Yamada', seat: '4A', meal: 'vegetarian' },
  { name: 'C. Dubois', seat: '4B' },
];

export const Cabin = defineComponent(() => {
  const chosen = signal<Passenger | null>(null);

  return html`
    <p style="display: flex; gap: 8px">
      ${repeat(passengers, (one) => html`<button class="quiet" @click=${chosen(one)}>${one.seat}</button>`, { key: 'seat' })}
    </p>
    ${when(
      chosen(),
      (passenger) => html`<p>${passenger.name}, meal: ${passenger.meal ?? 'none ordered'}</p>`,
      html`<p>Choose a seat.</p>`,
    )}
  `;
});
