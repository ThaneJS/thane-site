import { defineComponent, html } from 'thane';
import { GiftWrap } from './gift-wrap.component.js';
import { ShopFooter } from './shop-footer.component.js';

export const App = defineComponent(
  () => html`
    <h1>Kettle Lane</h1>
    ${GiftWrap()} ${ShopFooter()}
  `,
);
