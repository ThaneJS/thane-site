import { definePage, html } from 'thane';
import { navigate } from 'thane/router';
import { session, signInAs } from '../stores/Session.js';

export const SignInPage = definePage('/sign-in', ({ route }) => {
  const signIn = async () => {
    signInAs('Ada');
    await session.load();
    navigate(route.search.next);
  };

  return html`
    <h1>Sign in</h1>
    <p>You need an account for ${route.search.next}.</p>
    <button @click=${signIn}>Sign in as Ada</button>
  `;
});
