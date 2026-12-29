import { computed, defineComponent, html, repeat, signal } from 'thane';

type Book = { id: number; title: string; read: boolean };

export const ReadingList = defineComponent(() => {
  const books = signal<Book[]>([
    { id: 1, title: 'The Living Mountain', read: true },
    { id: 2, title: 'Waterlog', read: false },
  ]);
  const title = signal('');
  const unread = computed(() => books().filter((book) => !book.read).length);

  const add = () => {
    books([...books(), { id: Date.now(), title: title(), read: false }]);
    title('');
  };
  const toggle = (id: number) => books(books().map((book) => (book.id === id ? { ...book, read: !book.read } : book)));

  return html`
    <form @submit.prevent=${add}>
      <label for="title">Title</label>
      <input id="title" required bind:value=${title} />
      <button>Add the book</button>
    </form>
    <ul>
      ${repeat(
        books(),
        (book) => html`
          <li>
            <input id="book-${book.id}" type="checkbox" checked=${book.read} @change=${toggle(book.id)} />
            <label for="book-${book.id}">${book.title}</label>
          </li>
        `,
        { key: 'id', empty: html`<li>Nothing to read</li>` },
      )}
    </ul>
    <p>${unread()} still to read</p>
  `;
});
