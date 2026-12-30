import { defineComponent, html } from 'thane';
import { AskForTea } from './AskForTea.js';
import { ShopFooter } from './ShopFooter.js';

export const App = defineComponent(
  () => html`
    <h1>Kettle Lane</h1>
    ${AskForTea()} ${ShopFooter()}
  `,
);
