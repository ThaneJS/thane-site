import { defineComponent, html, signal, when } from 'thane';
import { session, signIn, signOut } from '../stores/Session.js';

/** What was typed is gone with the form */
const SignInForm = defineComponent(() => {
  const email = signal('ada@example.com');
  const password = signal('');

  return html`
    <form @submit.prevent=${signIn(email(), password())}>
      <label>Email <input type="email" autocomplete="username" required bind:value=${email} /></label>
      <label>
        Password <input type="password" autocomplete="current-password" required bind:value=${password} />
      </label>
      <button disabled=${signIn.pending()}>${signIn.pending() ? 'Signing in' : 'Sign in'}</button>
      ${when(signIn.error(), (error) => html`<p role="alert">${error.message}</p>`)}
    </form>
  `;
});

export const Account = defineComponent(
  () => html`
    ${when(
      session()?.user,
      (user) => html`
        <p>Signed in as ${user.name}</p>
        <button class="quiet" disabled=${signOut.pending()} @click=${signOut()}>Sign out</button>
        ${when(signOut.error(), (error) => html`<p role="alert">${error.message}</p>`)}
      `,
      when(session, SignInForm(), {
        loading: html`<p role="status">One moment</p>`,
        failed: html`<p role="alert">${session.error()?.message}</p>`,
      }),
    )}
  `,
);
