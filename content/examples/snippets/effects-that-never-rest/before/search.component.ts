import { defineComponent, effect, html, signal } from 'thane';

export const Search = defineComponent(() => {
  const query = signal('');
  const changes = signal(0);

  effect(() => {
    query();
    changes(changes() + 1);
  });

  return html`
    <label>Search <input type="search" bind:value=${query} /></label>
    <p>Looked up ${changes()} times</p>
  `;
});
