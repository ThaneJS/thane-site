import { computed, css, defineComponent, html, repeat, signal, when } from 'thane';
import { loadBooks } from '../services/Api.js';

export const Library = defineComponent(() => {
  const page = signal(1);
  const books = computed(async (signal) => loadBooks(page(), signal));
  const last = () => books()?.pages ?? 1;

  return {
    template: html`
      <div class="rows">
        ${when(
          books,
          (found) => html`
            <ul aria-busy=${books.loading()} class:old=${books.loading()}>
              ${repeat(found.rows, (book) => html`<li>${book.title}, ${book.year}</li>`, { key: 'id' })}
            </ul>
          `,
          {
            loading: html`<p>Loading the books…</p>`,
            failed: html`<p role="alert">No books came. <button @click=${books.reload()}>Try again</button></p>`,
          },
        )}
      </div>
      <nav aria-label="Pages of the library">
        <button class="quiet" disabled=${page() <= 1} @click=${page(page() - 1)}>Previous</button>
        <span role="status">Page ${page()} of ${last()}</span>
        <button class="quiet" disabled=${page() >= last()} @click=${page(page() + 1)}>Next</button>
      </nav>
    `,
    styles: css`
      .rows {
        min-height: 140px;
      }
      .old {
        opacity: 0.5;
      }
      nav {
        display: flex;
        gap: 12px;
        align-items: center;
      }
    `,
  };
});
