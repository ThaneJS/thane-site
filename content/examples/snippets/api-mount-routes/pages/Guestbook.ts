import { defineComponent, html, signal } from 'thane';
import { navigate } from 'thane/router';

const guest = signal('');

export const GuestbookPage = defineComponent(
  () => html`
    <h1>Lighthouse guestbook</h1>
    <form @submit.prevent=${navigate('/signed')}>
      <p><label for="guest">Your name</label> <input id="guest" bind:value=${guest} required /></p>
      <button>Sign</button>
    </form>
  `,
);

export const SignedPage = defineComponent(
  () => html`
    <h1>Thank you${guest() ? `, ${guest()}` : ''}</h1>
    <p>Mind the last nine steps. <a href="/">Sign again</a></p>
  `,
);
