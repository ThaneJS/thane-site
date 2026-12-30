import { css, defineComponent, html, signal } from 'thane';

export const Reviews = defineComponent<{ product: string }>(({ props }) => {
  const likes = signal(0);
  const say = () => (likes() === 0 ? 'Be the first' : `${likes()} so far`);

  return {
    template: html`
      <button @click=${likes(likes() + 1)}>I like ${props.product}</button> <span role="status">${say()}</span>
    `,
    styles: css`
      :host {
        display: block;
        border-top: 1px solid var(--line);
        padding-top: 12px;
      }
    `,
  };
});
