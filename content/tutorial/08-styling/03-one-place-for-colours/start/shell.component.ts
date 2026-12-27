import { css, defineComponent, html } from 'thane';
import { count } from './basket.store.js';
import { ShopFooter } from './shop-footer.component.js';

export const Shell = defineComponent(() => ({
  template: html`
    <header>
      <p class="name">Kettle Lane</p>
      <nav><a href="/">Teas</a> <a href="/basket">Basket (${count()})</a></nav>
    </header>
    <main><router-outlet></router-outlet></main>
    ${ShopFooter()}
  `,
  styles: css`
    :host {
      display: block;
      max-width: 60rem;
      margin: 0 auto;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      gap: 0 24px;
      align-items: baseline;
      justify-content: space-between;
      margin-bottom: 24px;
      border-bottom: 1px solid light-dark(#cfdcd4, #2d4739);
    }
    .name {
      color: light-dark(#1f6b45, #7ed4a6);
      font-size: 1.4rem;
      font-weight: 700;
    }
    main {
      min-height: 60vh;
    }
  `,
}));
