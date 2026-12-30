import { defineComponent, html } from 'thane';
import { count } from '../stores/Basket.js';
import { ShopFooter } from './ShopFooter.js';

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
