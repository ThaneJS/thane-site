import { css, defineComponent, html, repeat, signal } from 'thane';

export const CataloguePages = defineComponent(() => {
  const page = signal(1);

  return {
    template: html`
      <nav aria-label="Pages of the catalogue">
        <button disabled=${page() === 1} aria-label="Page before" @click=${page(page() - 1)}>←</button>
        ${repeat(
          [1, 2, 3, 4],
          (number) => html`
            <button class="quiet" aria-current=${number === page() ? 'page' : undefined} @click=${page(number)}>
              ${number}
            </button>
          `,
        )}
        <button disabled=${page() === 4} aria-label="Page after" @click=${page(page() + 1)}>→</button>
      </nav>
    `,
    styles: css`
      nav {
        display: flex;
        gap: 6px;
      }
      [aria-current='page'] {
        border-color: var(--accent-text);
        color: var(--accent-text);
      }
    `,
  };
});
