import { defineComponent, html, repeat, when } from 'thane';
import { add, clear, lines, total } from '../stores/Basket.js';

const assam = { id: 'assam', name: 'Assam', pence: 450 };
const sencha = { id: 'sencha', name: 'Sencha', pence: 620 };

export const Basket = defineComponent(
  () => html`
    <p><button @click=${add(assam)}>Add Assam</button> <button @click=${add(sencha)}>Add Sencha</button></p>
    <ul>
      ${repeat(lines(), (line) => html`<li>${line.quantity} × ${line.name}</li>`, {
        key: 'id',
        empty: html`<li>Nothing yet</li>`,
      })}
    </ul>
    <p>Total £${(total() / 100).toFixed(2)}</p>
    ${when(lines().length > 0, html`<button class="quiet" @click=${clear}>Empty the basket</button>`)}
  `,
);
