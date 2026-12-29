import { defineComponent, html, signal } from 'thane';

export const Likes = defineComponent(() => {
  const likes = signal(0);

  return html`<button @click=${likes(likes() + 1)}>${likes()} likes</button>`;
});
