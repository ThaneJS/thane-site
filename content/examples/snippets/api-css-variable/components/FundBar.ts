import { css, defineComponent, html, signal } from 'thane';

export const FundBar = defineComponent(() => {
  const raised = signal(35);

  return {
    template: html`
      <p>${raised()} % of the new church roof</p>
      <div class="bar" style="--raised: ${raised()}%"></div>
      <button @click=${raised(Math.min(100, raised() + 15))}>Give</button>
    `,
    styles: css`
      .bar {
        height: 14px;
        margin-bottom: 12px;
        border-radius: 7px;
        background: linear-gradient(var(--good) 0 0) no-repeat var(--line);
        background-size: var(--raised) 100%;
        transition: background-size 0.4s;
      }
    `,
  };
});
