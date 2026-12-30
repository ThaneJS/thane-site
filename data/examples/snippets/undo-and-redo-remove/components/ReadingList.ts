import { defineComponent, html, repeat, signal, when } from 'thane';

type Book = { id: number; title: string };

export const ReadingList = defineComponent(() => {
  const books = signal<Book[]>([
    { id: 1, title: 'The Left Hand of Darkness' },
    { id: 2, title: 'Invisible Cities' },
    { id: 3, title: 'The Dispossessed' },
  ]);
  const removed = signal<{ title: string; before: Book[] } | null>(null);

  const remove = (book: Book) => {
    removed({ title: book.title, before: books() });
    books(books().filter((one) => one.id !== book.id));
  };
  const undo = (before: Book[]) => {
    books(before);
    removed(null);
  };

  return html`
    <ul>
      ${repeat(
        books(),
        (book) => html`
          <li>
            ${book.title} <button class="quiet" aria-label="Remove ${book.title}" @click=${remove(book)}>Remove</button>
          </li>
        `,
        { key: 'id', empty: html`<li>Nothing left to read.</li>` },
      )}
    </ul>
    <p role="status">
      ${when(
        removed(),
        (last) => html`${last.title} is off the list. <button @click=${undo(last.before)}>Undo</button>`,
      )}
    </p>
  `;
});
