import { css, defineComponent, html, repeat, signal } from 'thane';

type SeatPick = CustomEvent<{ seat: string }>;

declare global {
  interface HTMLElementEventMap {
    'seat-pick': SeatPick;
  }
}

const Seat = defineComponent<{ seat: string; picked: boolean }>(({ props, root }) => {
  const pick = () =>
    root.dispatchEvent(
      new CustomEvent('seat-pick', { bubbles: true, detail: { seat: props.seat } }) satisfies SeatPick,
    );

  return html`
    <button class:quiet=${!props.picked} aria-pressed=${props.picked} aria-label="Seat ${props.seat}" @click=${pick}>
      ${props.seat}
    </button>
  `;
});

const Row = defineComponent<{ letter: string; picked: string[] }>(({ props }) => ({
  template: html`
    ${repeat([1, 2, 3, 4], (number) =>
      Seat({ seat: `${props.letter}${number}`, picked: props.picked.includes(`${props.letter}${number}`) }),
    )}
  `,
  styles: css`
    :host {
      display: flex;
      gap: 8px;
      margin-bottom: 8px;
    }
  `,
}));

export const Hall = defineComponent(() => {
  const picked = signal<string[]>([]);
  const toggle = (seat: string) =>
    picked(picked().includes(seat) ? picked().filter((one) => one !== seat) : [...picked(), seat]);

  return html`
    <div role="group" aria-label="Seats" @seat-pick=${(event) => toggle(event.detail.seat)}>
      ${Row({ letter: 'A', picked: picked() })} ${Row({ letter: 'B', picked: picked() })}
    </div>
    <p role="status">${picked().length === 0 ? 'Pick your seats.' : `Your seats: ${picked().join(', ')}`}</p>
  `;
});
