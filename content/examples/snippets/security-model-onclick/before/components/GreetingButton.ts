import { defineComponent, html, signal } from 'thane';

export const GreetingButton = defineComponent(() => {
  const guest = signal('Ada');

  return html`<button onclick=${`alert('Hello ${guest()}')`}>Greet</button>`;
});
