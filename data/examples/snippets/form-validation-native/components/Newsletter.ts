import { css, defineComponent, html, signal } from 'thane';

export const Newsletter = defineComponent(() => {
  const email = signal('');
  const sent = signal('');

  return {
    template: html`
      <form @submit.prevent=${sent(email())}>
        <label for="email">Email</label>
        <input id="email" type="email" autocomplete="email" required bind:value=${email} />
        <button>Sign up</button>
      </form>
      <p role="status">${sent() ? `The first letter goes to ${sent()}.` : 'One letter a month.'}</p>
    `,
    styles: css`
      form {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      input:user-invalid {
        border-color: var(--bad);
      }
    `,
  };
});
