import { action, defineComponent, html, signal } from 'thane';
import { subscribe } from '../services/Api.js';

export const NewsletterForm = defineComponent(() => {
  const email = signal('ines@example.com');
  const status = signal('');
  const join = action(async () => {
    try {
      status(`We write to ${await subscribe(email())}`);
    } catch (error) {
      console.error(error);
    }
  });

  return html`
    <form @submit.prevent=${join()}>
      <label for="email">Email</label>
      <input id="email" type="email" bind:value=${email} /> <button disabled=${join.pending()}>Join</button>
    </form>
    <p role="status">${status()}</p>
  `;
});
