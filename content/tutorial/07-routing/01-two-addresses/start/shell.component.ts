import { defineComponent, html } from 'thane';
import { BasketPage } from './basket.page.js';
import { ShopFooter } from './shop-footer.component.js';
import { TeasPage } from './teas.page.js';

export const Shell = defineComponent(
  () => html`
    <header>
      <p><strong>Kettle Lane</strong></p>
    </header>
    <main> ${TeasPage()} ${BasketPage()} </main>
    ${ShopFooter()}
  `,
);
