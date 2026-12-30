import { css, defineComponent, html, signal } from 'thane';

export const Departure = defineComponent(() => {
  const late = signal(true);

  return {
    template: html`
      <p className=${late() ? 'late' : 'on-time'}>10:42 to Bristol, platform 4</p>
      <button class="quiet" @click=${late(!late())}>${late() ? 'Mark as on time' : 'Mark as late'}</button>
    `,
    styles: css`
      .late {
        color: var(--bad);
      }
      .on-time {
        color: var(--good);
      }
    `,
  };
});
