import { defineComponent, html } from 'thane';
import { TeaCard } from './tea-card.component.js';

export const App = defineComponent(
  () => html`
    <h1>Kettle Lane</h1>
    <p>Loose-leaf tea, packed on the day we send it.</p>
    ${TeaCard()}
  `,
);
