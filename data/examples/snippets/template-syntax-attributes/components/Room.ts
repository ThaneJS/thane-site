import { css, defineComponent, html, signal } from 'thane';

export const Room = defineComponent(() => {
  const seats = signal(6);
  const booked = signal(false);

  return {
    template: html`
      <section class="room" class:booked=${booked()} title=${booked() ? 'Booked by you' : undefined}>
        <h3>Harbour room</h3>
        <div class="bar" style="width: ${(seats() / 12) * 100}%"></div>
        <label for="seats">${seats()} seats</label>
        <input
          id="seats"
          type="range"
          min="1"
          max="12"
          value=${seats()}
          disabled=${booked()}
          @input=${(event) => seats(event.currentTarget.valueAsNumber)}
        />
      </section>
      <button aria-pressed=${booked()} @click=${booked(!booked())}>${booked() ? 'Release it' : 'Book it'}</button>
    `,
    styles: css`
      .room {
        margin-bottom: 12px;
        padding: 12px;
        border: 1px solid var(--line);
        border-radius: 6px;
      }
      .booked {
        border-color: var(--good);
      }
      .bar {
        height: 6px;
        margin-bottom: 8px;
        background: var(--accent-text);
      }
    `,
  };
});
