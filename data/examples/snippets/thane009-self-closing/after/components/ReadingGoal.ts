import { css, defineComponent, html, signal } from 'thane';

export const ReadingGoal = defineComponent(() => {
  const pages = signal(120);

  return {
    template: html`
      <div class="bar" style="width: ${pages() / 3}%"></div>
      <p>${pages()} of 300 pages</p>
      <button @click=${pages(Math.min(pages() + 30, 300))}>Read 30 more</button>
    `,
    styles: css`
      .bar {
        height: 10px;
        margin-bottom: 12px;
        border-radius: 5px;
        background: var(--accent-text);
        transition: width 0.3s;
      }
    `,
  };
});
