import { defineComponent, html, signal } from 'thane';

export const GreetingButton = defineComponent(() => {
  const guest = signal('Ada');

  return html`<button @click=${() => alert(`Hello ${guest()}`)}>Greet</button>`;
});
