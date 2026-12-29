import { defineComponent, html, repeat, signal } from 'thane';

interface Book {
  id: number;
  title: string;
  read: boolean;
}

export const BooksRead = defineComponent(() => {
  const books = signal<Book[]>([
    { id: 1, title: 'Middlemarch', read: false },
    { id: 2, title: 'Things Fall Apart', read: true },
  ]);

  const toggle = (book: Book) => {
    books(books().map((one) => (one.id === book.id ? { ...one, read: !one.read } : one)));
  };

  return html`
    <ul>
      ${repeat(
        books(),
        (book) => html`
          <li>
            <label><input type="checkbox" checked=${book.read} @change=${toggle(book)} /> ${book.title}</label>
          </li>
        `,
        { key: 'id' },
      )}
    </ul>
    <p>${books().filter((book) => book.read).length} of ${books().length} read</p>
  `;
});
