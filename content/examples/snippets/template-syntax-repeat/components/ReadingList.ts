import { defineComponent, html, repeat, signal } from 'thane';

type Book = { isbn: string; title: string };
const shelf: Book[] = [
  { isbn: '9780141439518', title: 'Pride and Prejudice' },
  { isbn: '9780141439600', title: 'A Tale of Two Cities' },
  { isbn: '9780141441146', title: 'Jane Eyre' },
];

export const ReadingList = defineComponent(() => {
  const books = signal(shelf);

  return html`
    <ul>
      ${repeat(
        books(),
        (book, index) => html`
          <li>
            ${index + 1}. ${book.title}
            <button class="quiet" @click=${books(books().filter((one) => one.isbn !== book.isbn))}>Read it</button>
          </li>
        `,
        { key: 'isbn', empty: html`<li>Nothing left to read.</li>` },
      )}
    </ul>
    <button @click=${books([...books()].reverse())}>Turn the list round</button>
    <button class="quiet" @click=${books(shelf)}>Start again</button>
  `;
});
