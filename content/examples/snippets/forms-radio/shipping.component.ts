import { defineComponent, html, signal } from 'thane';

export const Shipping = defineComponent(() => {
  const way = signal<'post' | 'courier' | 'collect'>('post');

  return html`
    <fieldset>
      <legend>How should it get to you?</legend>
      <label><input type="radio" name="way" checked=${way() === 'post'} @change=${way('post')} /> Post</label>
      <label><input type="radio" name="way" checked=${way() === 'courier'} @change=${way('courier')} /> Courier</label>
      <label><input type="radio" name="way" checked=${way() === 'collect'} @change=${way('collect')} /> Collect</label>
    </fieldset>
    <p>${way() === 'collect' ? 'Ready in the shop from 10:00.' : 'Two working days at most.'}</p>
    <button class="quiet" @click=${way('post')}>Back to post</button>
  `;
});
