import { defineComponent, html } from 'thane';
import { navigate } from 'thane/router';
import { signedIn } from '../stores/Session.js';

export const OrdersPage = defineComponent(() => {
  const signOut = () => {
    signedIn(false);
    navigate('/');
  };

  return html`
    <h1>Your orders</h1>
    <p>One bag of flour, on its way.</p>
    <button @click=${signOut}>Sign out</button>
  `;
});

export const SignInPage = defineComponent(() => {
  const signIn = () => {
    signedIn(true);
    navigate('/orders');
  };

  return html`
    <h1>Sign in</h1>
    <p>Orders are for customers of the mill.</p>
    <button @click=${signIn}>Sign in as Ada</button>
  `;
});
