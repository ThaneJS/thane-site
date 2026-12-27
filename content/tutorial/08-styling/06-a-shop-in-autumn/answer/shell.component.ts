import { css, defineComponent, html, signal } from 'thane';
import { count } from './basket.store.js';
import { ShopFooter } from './shop-footer.component.js';

export const Shell = defineComponent(() => {
  const autumn = signal(false);
  return {
    template: html`
      <div class:autumn=${autumn()}>
        <header>
          <p class="name">Kettle Lane</p>
          <nav><a href="/">Teas</a> <a href="/basket">Basket (${count()})</a></nav>
          <button class:quiet=${!autumn()} aria-pressed=${autumn()} @click=${autumn(!autumn())}>Autumn</button>
        </header>
        <main><router-outlet></router-outlet></main>
        ${ShopFooter()}
      </div>
    `,
    styles: css`
      :host {
        display: block;
        max-width: 60rem;
        margin: 0 auto;
      }
      .autumn {
        --leaf: light-dark(#a8480f, #f0a56b);
        --edge: light-dark(#ecd5c3, #5a3a26);
        --accent: #a8480f;
        --accent-text: light-dark(#a8480f, #f0a56b);
      }
      header {
        display: flex;
        flex-wrap: wrap;
        gap: 0 24px;
        align-items: baseline;
        justify-content: space-between;
        margin-bottom: 24px;
        border-bottom: 1px solid var(--edge);
      }
      .name {
        color: var(--leaf);
        font-size: 1.4rem;
        font-weight: 700;
      }
      nav a[aria-current='page'] {
        color: inherit;
        font-weight: 700;
        text-decoration: none;
      }
      main {
        min-height: 60vh;
      }
    `,
  };
});
