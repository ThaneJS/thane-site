import { action, defineComponent, html, signal } from 'thane';
import { sendLike } from './api.js';

export const ArticleLikes = defineComponent(() => {
  const likes = signal(41);
  const like = action(async () => {
    const count = likes();
    await sendLike();
    likes(count + 1);
  });

  return html`
    <p>${likes()} readers like this article</p>
    <button @click=${like()}>I like it</button>
    ${like.error()?.message}
  `;
});
