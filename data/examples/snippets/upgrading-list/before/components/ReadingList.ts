import { defineComponent, html, repeat, signal } from 'thane';

export const ReadingList = defineComponent(() => {
  const books = signal([
    { id: 1, title: 'Middlemarch' },
    { id: 2, title: 'Persuasion' },
  ]);

  return html`
    <ul>
      ${repeat(
        books(),
        (book) => html`<li>${book.title}</li>`,
        html`<li>Nothing to read</li>`,
        (book) => book.id,
      )}
    </ul>
    <button @click=${books([])}>Read them all</button>
  `;
});
