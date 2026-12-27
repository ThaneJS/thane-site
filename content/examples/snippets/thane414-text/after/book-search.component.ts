import { computed, defineComponent, html, signal } from 'thane';

export const BookSearch = defineComponent(() => {
  const author = signal('Achebe');
  const address = computed(() => `/api/books?author=${encodeURIComponent(author())}`);

  return html`
    <label for="author">Author</label>
    <input id="author" bind:value=${author} />
    <p>Asks for <code>${address()}</code></p>
  `;
});
