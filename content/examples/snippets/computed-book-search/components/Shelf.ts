import { computed, defineComponent, html, repeat, signal } from 'thane';

const books = [
  { title: 'Piranesi', author: 'Susanna Clarke', year: 2020 },
  { title: 'The Dispossessed', author: 'Ursula K. Le Guin', year: 1974 },
  { title: 'Middlemarch', author: 'George Eliot', year: 1871 },
  { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', year: 1968 },
];

export const Shelf = defineComponent(() => {
  const search = signal('');
  const newestFirst = signal(false);

  const shown = computed(() => {
    const words = search().trim().toLowerCase();
    return books
      .filter((book) => `${book.title} ${book.author}`.toLowerCase().includes(words))
      .sort((a, b) => (newestFirst() ? b.year - a.year : a.title.localeCompare(b.title)));
  });

  return html`
    <label>Search <input type="search" bind:value=${search} /></label>
    <label><input type="checkbox" bind:checked=${newestFirst} /> Newest first</label>
    <ul>
      ${repeat(shown(), (book) => html`<li>${book.title}, ${book.author} (${book.year})</li>`, {
        key: 'title',
        empty: html`<li>No book matches.</li>`,
      })}
    </ul>
    <p>${shown().length} of ${books.length} books</p>
  `;
});
