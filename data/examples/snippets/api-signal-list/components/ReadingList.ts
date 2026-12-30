import { defineComponent, html, repeat, signal } from 'thane';

type Book = { id: number; title: string; read: boolean };

export const ReadingList = defineComponent(() => {
  const books = signal<Book[]>([
    { id: 1, title: 'Middlemarch', read: true },
    { id: 2, title: 'Kindred', read: false },
    { id: 3, title: 'The Leopard', read: false },
  ]);

  const tick = (id: number) => books(books().map((book) => (book.id === id ? { ...book, read: !book.read } : book)));
  const remove = (id: number) => books(books().filter((book) => book.id !== id));

  return html`
    <ul>
      ${repeat(
        books(),
        (book) => html`
          <li>
            <label><input type="checkbox" checked=${book.read} @change=${tick(book.id)} /> ${book.title}</label>
            <button class="quiet" aria-label="Remove ${book.title}" @click=${remove(book.id)}>Remove</button>
          </li>
        `,
        { key: 'id' },
      )}
    </ul>
    <p>${books().filter((book) => book.read).length} of ${books().length} read</p>
  `;
});
