import { defineComponent, html, when } from 'thane';
import { navigate } from 'thane/router';
import { session, signInAs } from '../stores/Session.js';

export const Shell = defineComponent(() => {
  const signOut = () => {
    signInAs('');
    navigate('/');
  };

  return html`
    <nav aria-label="Main">
      <a href="/">Shop</a> <a href="/orders">Orders</a> <a href="/addresses">Addresses</a>
      ${when(session()?.user, (user) => html`<button class="quiet" @click=${signOut}>Sign out ${user}</button>`)}
      ${session.error()?.message}
    </nav>
    <router-outlet></router-outlet>
  `;
});

export const NotFound = defineComponent(() => html`<h1>No such page</h1>`);
