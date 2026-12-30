import { defineComponent, html, repeat } from 'thane';
import { money, settings } from '../stores/Currency.js';

const rooms = [
  { name: 'Single room', price: 64 },
  { name: 'Double room', price: 92 },
];

export const Prices = defineComponent(
  () => html`
    <button @click=${settings.currency('GBP')}>Pounds</button> <button @click=${settings.currency('EUR')}>Euros</button>
    <p>Prices in ${settings.currency()}</p>
    <ul>
      ${repeat(rooms, (room) => html`<li>${room.name}: ${money(room.price)}</li>`, { key: 'name' })}
    </ul>
  `,
);
