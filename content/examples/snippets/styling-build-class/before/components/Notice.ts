import { css, defineComponent, html } from 'thane';

const NoticeCard = defineComponent(() => html`<p>The lift is out of order until Monday.</p>`);

export const Hallway = defineComponent(() => ({
  template: html`${NoticeCard()}`,
  styles: css`
    ._notice-card {
      display: block;
      padding: 12px;
      background: var(--panel);
    }
  `,
}));
