import { defineComponent, html, signal } from 'thane';

export const App = defineComponent(() => {
  const search = signal('');
  return html`
    <h1>The warehouse</h1>
    <label for="search">Find a tea</label>
    <input id="search" bind:value=${search} />
    <p role="status"></p>
    <ul></ul>
  `;
});
