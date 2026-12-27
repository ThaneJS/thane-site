import { defineComponent, html } from 'thane';
import { count } from './basket.store.js';
import { ShopFooter } from './shop-footer.component.js';

export const Shell = defineComponent(
  () => html`
    <header>
      <p><strong>Kettle Lane</strong></p>
      <nav><a href="/">Teas</a> <a href="/baskets">Basket (${count()})</a></nav>
    </header>
    <main><router-outlet></router-outlet></main>
    ${ShopFooter()}
  `,
);
