import { computed, defineComponent, html, signal, when } from 'thane';
import { loadBook } from '../services/Api.js';

export const BookPage = defineComponent(() => {
  const id = signal(1);
  const book = computed(async (signal) => loadBook(id(), signal));

  return html`
    <p>Book ${id()} of 3 <button @click=${id((id() % 3) + 1)}>Next book</button></p>
    ${when(
      book,
      (found) => html`
        <h3>${found.title}</h3>
        <p>by ${found.author} ${book.loading() ? '(fetching another)' : ''}</p>
      `,
      {
        loading: html`<p>Fetching the book</p>`,
        failed: html` <p role="alert">${book.error()?.message} <button @click=${book.reload()}>Try again</button></p> `,
      },
    )}
  `;
});
