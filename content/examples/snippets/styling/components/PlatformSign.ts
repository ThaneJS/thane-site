import { css, defineComponent, html, signal } from 'thane';

export const PlatformSign = defineComponent(() => {
  const late = signal(false);

  return {
    template: html`
      <h3>Platform 4</h3>
      <p class:late=${late()}>17:42 to Lyon, ${late() ? '12 minutes late' : 'on time'}</p>
      <button class="quiet" @click=${late(!late())}>${late() ? 'It caught up' : 'Report a delay'}</button>
    `,
    styles: css`
      :host {
        display: block;
        max-width: 320px;
        padding: 16px;
        border-left: 4px solid var(--accent);
        background: var(--panel);
      }
      p {
        color: var(--good);

        &.late {
          color: var(--bad);
          font-weight: 600;
        }
      }
    `,
  };
});
