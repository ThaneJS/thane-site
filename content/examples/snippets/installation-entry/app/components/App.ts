import { defineComponent, html, signal } from 'thane';

export const App = defineComponent(() => {
  const count = signal(0);

  return html`<button @click=${count(count() + 1)}>Clicked ${count()} times</button>`;
});
