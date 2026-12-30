import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { searchTeas } from '../services/Api.js';

export const App = defineComponent(() => {
  const search = signal('');
  const found = computed(async (signal) => searchTeas(search(), signal));
  return html`
    <h1>The warehouse</h1>
    <label for="search">Find a tea</label>
    <input id="search" bind:value=${search} />
    <p role="status">${found.loading() ? 'Searching…' : ''}</p>
    ${when(
      found,
      (names) => html`
        <ul>
          ${repeat(names, (name) => html`<li>${name}</li>`, { empty: html`<li>Nothing of that name.</li>` })}
        </ul>
      `,
      { failed: html`<p role="alert">${found.error()?.message}</p>` },
    )}
  `;
});
