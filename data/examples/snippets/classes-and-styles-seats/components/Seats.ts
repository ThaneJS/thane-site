import { css, defineComponent, html, repeat, signal } from 'thane';

const seats = Array.from({ length: 18 }, (_, index) => ({
  name: `${'ABC'[Math.floor(index / 6)]}${(index % 6) + 1}`,
  sold: [2, 3, 8, 13].includes(index),
}));

export const Seats = defineComponent(() => {
  const chosen = signal<string[]>(['B4']);
  const toggle = (name: string) =>
    chosen(chosen().includes(name) ? chosen().filter((one) => one !== name) : [...chosen(), name]);

  return {
    template: html`
      <div class="room">
        ${repeat(
          seats,
          (seat) => html`
            <button
              class="seat"
              class:sold=${seat.sold}
              class:chosen=${chosen().includes(seat.name)}
              aria-pressed=${chosen().includes(seat.name)}
              disabled=${seat.sold}
              @click=${toggle(seat.name)}
            >
              ${seat.name}
            </button>
          `,
          { key: 'name' },
        )}
      </div>
      <p>${chosen().length === 0 ? 'No seat chosen' : `Your seats: ${chosen().join(', ')}`}</p>
    `,
    styles: css`
      .room {
        display: grid;
        grid-template-columns: repeat(6, 46px);
        gap: 6px;
        margin-bottom: 12px;
      }
      .seat {
        padding: 0;
        border-color: var(--line);
        background: var(--panel);
        color: var(--ink);
      }
      .chosen {
        background: var(--accent);
        color: #fff;
      }
      .sold {
        text-decoration: line-through;
      }
    `,
  };
});
