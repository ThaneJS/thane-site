import { css, defineComponent, html, repeat, type Signal } from 'thane';

const seats = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4'];

export const SeatMap = defineComponent<{ seat: Signal<string> }>(({ props }) => ({
  template: html`
    <div class="seats" role="group" aria-label="Seats">
      ${repeat(
        seats,
        (name) => html`
          <button class="quiet" aria-pressed=${props.seat() === name} @click=${props.seat(name)}>${name}</button>
        `,
        { key: (name) => name },
      )}
    </div>
  `,
  styles: css`
    .seats {
      display: grid;
      grid-template-columns: repeat(4, 4rem);
      gap: 8px;
      margin: 12px 0;
    }
    [aria-pressed='true'] {
      border-color: var(--accent-text);
      color: var(--accent-text);
    }
  `,
}));
