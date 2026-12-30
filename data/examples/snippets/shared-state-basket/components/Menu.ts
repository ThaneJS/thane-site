import { defineComponent, html, repeat } from 'thane';
import { add, type Tea } from '../stores/Basket.js';

const teas: Tea[] = [
  { id: 'assam', name: 'Assam', price: 6.5 },
  { id: 'sencha', name: 'Sencha', price: 8.25 },
];

export const Menu = defineComponent(
  () => html`
    <ul>
      ${repeat(teas, (tea) => html`<li>${tea.name} <button @click=${add(tea)}>Add for £${tea.price.toFixed(2)}</button></li>`, { key: 'id' })}
    </ul>
  `,
);
