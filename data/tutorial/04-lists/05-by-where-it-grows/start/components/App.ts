import { defineComponent, html, repeat } from 'thane';
import { teas } from '../stores/Teas.js';

export const App = defineComponent(
  () => html`
    <h1>The catalogue</h1>
    <ul>
      ${repeat(teas, (tea) => html`<li>${tea.name}, ${tea.origin}</li>`, { key: 'id' })}
    </ul>
  `,
);
