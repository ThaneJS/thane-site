import { computed, css, defineComponent, html, repeat, signal, when } from 'thane';
import { forgetBook, getBook } from '../stores/Books.js';

const shelf = [
  { id: 'cities', short: 'Cities' },
  { id: 'left', short: 'Darkness' },
  { id: 'sea', short: 'The Sea' },
];

export const BookShelf = defineComponent(() => {
  const chosen = signal('cities');
  const book = computed(async () => {
    const start = performance.now();
    const found = await getBook(chosen());
    return { ...found, took: Math.round(performance.now() - start) };
  });
  const loadAgain = () => {
    forgetBook(chosen());
    book.reload();
  };

  return {
    template: html`
      <div role="group" aria-label="Books">
        ${repeat(
          shelf,
          (one) => html`
            <button class:quiet=${chosen() !== one.id} aria-pressed=${chosen() === one.id} @click=${chosen(one.id)}>
              ${one.short}
            </button>
          `,
          { key: 'id' },
        )}
      </div>
      ${when(
        book,
        (found) => html`
          <h2>${found.title}</h2>
          <p>${found.by}, ${found.year}. Answered in ${found.took} ms.</p>
        `,
        { loading: html`<p role="status">Loading…</p>` },
      )}
      ${when(book.error(), (error) => html`<p role="alert">${error.message}</p>`)}
      <button class="quiet" @click=${loadAgain}>${book.loading() ? 'Loading…' : 'Load again'}</button>
    `,
    styles: css`
      div {
        display: flex;
        gap: 8px;
        margin-bottom: 12px;
      }
    `,
  };
});
