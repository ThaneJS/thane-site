import { defineComponent, html, repeat } from 'thane';
import { teas } from '../stores/Teas.js';

export const App = defineComponent(
  () => html`
    <h1>Ask the shopkeeper</h1>
    <ul>
      ${repeat(teas, (tea) => html`<li><button class="quiet">${tea.name}</button></li>`, { key: 'id' })}
    </ul>
    <p>Press a tea to hear about it.</p>
  `,
);
