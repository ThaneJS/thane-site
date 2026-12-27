import { defineComponent, html } from 'thane';
import { href } from 'thane/router';
import { count } from './basket.store.js';
import { ShopFooter } from './shop-footer.component.js';

export const Shell = defineComponent(
  () => html`
    <header>
      <p><strong>Kettle Lane</strong></p>
      <nav>
        <a href="/">Teas</a> <a href="/basket">Basket (${count()})</a>
        <a href=${href('/teas/:id', { id: 'coffee' })}>Coffee</a>
      </nav>
    </header>
    <main><router-outlet></router-outlet></main>
    ${ShopFooter()}
  `,
);
