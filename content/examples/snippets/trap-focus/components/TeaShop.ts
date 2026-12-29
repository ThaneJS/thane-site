import { css, defineComponent, html, ref, signal, when } from 'thane';

export const TeaShop = defineComponent(() => {
  const open = signal(false);
  const opener = ref<HTMLButtonElement>();
  const heading = ref<HTMLHeadingElement>();

  // The page follows a write at once, so the element to focus is there on the next line
  const show = () => {
    open(true);
    heading.el.focus();
  };
  const hide = () => {
    open(false);
    opener.el.focus();
  };

  return {
    template: html`
      <div class="shop">
        <main inert=${open() ? '' : null}>
          <h2>Teas</h2>
          <p><a href="#assam">Assam</a>, <a href="#sencha">Sencha</a>, <a href="#rooibos">Rooibos</a></p>
          <button ${opener} @click=${show}>Show the basket</button>
        </main>
        ${when(
          open(),
          html`
            <aside role="dialog" aria-modal="true" aria-labelledby="basket-heading" @keydown.esc=${hide}>
              <h2 ${heading} id="basket-heading" tabindex="-1">Basket</h2>
              <label for="tins">Tins of Assam</label>
              <input id="tins" type="number" value="2" min="0" />
              <p class="actions"
                ><button @click=${hide}>Pay</button> <button class="quiet" @click=${hide}>Close</button></p
              >
            </aside>
          `,
        )}
      </div>
    `,
    styles: css`
      .shop {
        display: flex;
        gap: 16px;
        min-height: 200px;
      }
      main {
        flex: 1;
        transition: opacity 150ms;
      }
      main[inert] {
        opacity: 0.35;
      }
      aside {
        width: 15rem;
        padding: 16px;
        border-left: 1px solid var(--line);
        background: var(--panel);
      }
      input {
        width: 5rem;
      }
      .actions {
        margin-top: 16px;
      }
    `,
  };
});
