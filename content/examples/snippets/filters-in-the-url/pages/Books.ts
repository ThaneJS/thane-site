import { computed, defineComponent, definePage, effect, html, repeat, signal } from 'thane';
import { href } from 'thane/router';

const books = [
  { title: 'Middlemarch', author: 'George Eliot', year: 1871 },
  { title: 'Disgrace', author: 'J. M. Coetzee', year: 1999 },
  { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', year: 1969 },
  { title: 'Cry, the Beloved Country', author: 'Alan Paton', year: 1948 },
];

export const BooksPage = definePage('/books', ({ route }) => {
  const text = signal(route.search.q);
  const sort = signal<string>(route.search.sort);
  const newer = signal(route.search.newer);

  const address = computed(() =>
    href('/books', {
      q: text() || undefined,
      sort: sort() === 'year' ? 'year' : undefined,
      newer: newer(),
    }),
  );
  effect(() => history.replaceState(history.state, '', address()));

  const shown = computed(() =>
    books
      .filter((book) => `${book.title} ${book.author}`.toLowerCase().includes(text().toLowerCase()))
      .filter((book) => !newer() || book.year >= 1960)
      .sort((a, b) => (sort() === 'year' ? a.year - b.year : a.title.localeCompare(b.title))),
  );

  return html`
    <h1>Books</h1>
    <p><label for="q">Search</label> <input id="q" type="search" bind:value=${text} /></p>
    <p>
      <label for="sort">Sort by</label>
      <select id="sort" bind:value=${sort}>
        <option value="title">Title</option>
        <option value="year">Year</option>
      </select>
    </p>
    <p>
      <label><input type="checkbox" bind:checked=${newer} /> From 1960 on</label>
    </p>
    <ul>
      ${repeat(shown(), (book) => html`<li>${book.title}, ${book.author} (${book.year})</li>`, {
        key: 'title',
        empty: html`<li>No book matches</li>`,
      })}
    </ul>
    <p>The address: <code>${address()}</code></p>
  `;
});

export const NotFound = defineComponent(() => html`<p>There is no page here. <a href="/books">All books</a></p>`);
