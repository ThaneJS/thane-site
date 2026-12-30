import { defineComponent, html } from 'thane';
import { BasketPage } from '../pages/Basket.js';
import { ShopFooter } from './ShopFooter.js';
import { TeasPage } from '../pages/Teas.js';

export const Shell = defineComponent(
  () => html`
    <header>
      <p><strong>Kettle Lane</strong></p>
    </header>
    <main> ${TeasPage()} ${BasketPage()} </main>
    ${ShopFooter()}
  `,
);
