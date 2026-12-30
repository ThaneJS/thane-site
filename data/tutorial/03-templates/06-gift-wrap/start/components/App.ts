import { defineComponent, html } from 'thane';
import { GiftWrap } from './GiftWrap.js';
import { ShopFooter } from './ShopFooter.js';

export const App = defineComponent(
  () => html`
    <h1>Kettle Lane</h1>
    ${GiftWrap()} ${ShopFooter()}
  `,
);
