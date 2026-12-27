import { defineComponent, html } from 'thane';
import { ShopFooter } from './shop-footer.component.js';

export const Shell = defineComponent(
  () => html`
    <header>
      <p><strong>Kettle Lane</strong></p>
      <nav><a href="/">Teas</a> <a href="/basket">Basket</a></nav>
    </header>
    <main><router-outlet></router-outlet></main>
    ${ShopFooter()}
  `,
);
