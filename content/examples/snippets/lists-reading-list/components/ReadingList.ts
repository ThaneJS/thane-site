import { defineComponent, html, repeat, signal } from 'thane';

type Book = { id: number; title: string };

export const ReadingList = defineComponent(() => {
  const title = signal('');
  const books = signal<Book[]>([
    { id: 1, title: 'Piranesi' },
    { id: 2, title: 'The Summer Book' },
    { id: 3, title: 'Kindred' },
  ]);

  const add = () => {
    if (title().trim()) books([...books(), { id: Date.now(), title: title().trim() }]);
    title('');
  };
  const readNext = (book: Book) => books([book, ...books().filter((one) => one.id !== book.id)]);
  const finish = (book: Book) => books(books().filter((one) => one.id !== book.id));

  return html`
    <form @submit.prevent=${add}>
      <label>Title <input bind:value=${title} /></label> <button>Add</button>
    </form>
    <ol>
      ${repeat(
        books(),
        (book, index) => html`
          <li>
            <button class="quiet" disabled=${index === 0} @click=${readNext(book)}>Read next</button>
            ${book.title}
            <button class="quiet" @click=${finish(book)}>Finished</button>
          </li>
        `,
        { key: 'id', empty: html`<li>Nothing left to read.</li>` },
      )}
    </ol>
  `;
});
