import { defineComponent, html } from 'thane';
import { OpeningHours } from './opening-hours.component.js';
import { ShopFooter } from './shop-footer.component.js';
import { TeaCard } from './tea-card.component.js';

export const App = defineComponent(
  () => html`
    <h1>Kettle Lane</h1>
    <p>Loose-leaf tea, packed on the day we send it.</p>
    ${TeaCard()} ${OpeningHours()} ${ShopFooter()}
  `,
);
