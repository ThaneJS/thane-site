import { defineComponent, html, signal } from 'thane';

export const Newsletter = defineComponent(() => {
  const email = signal('');
  const joined = signal('');

  return html`
    <form @submit.preventDefault=${joined(email())}>
      <label for="email">Email</label>
      <input id="email" type="email" required bind:value=${email} />
      <button>Join</button>
    </form>
    <p role="status">${joined()}</p>
  `;
});
