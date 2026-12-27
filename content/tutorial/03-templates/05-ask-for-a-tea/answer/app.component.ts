import { defineComponent, html } from 'thane';
import { AskForTea } from './ask-for-tea.component.js';
import { ShopFooter } from './shop-footer.component.js';

export const App = defineComponent(
  () => html`
    <h1>Kettle Lane</h1>
    ${AskForTea()} ${ShopFooter()}
  `,
);
