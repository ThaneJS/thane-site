import { defineComponent, html, repeat, when } from 'thane';
import { count, lines, order, receipt } from '../stores/Basket.js';
import { Message } from '../components/Message.js';

export const BasketPage = defineComponent(
  () => html`
    <h1>Your basket</h1>
    ${when(receipt(), (number) => html`<p role="status">Thank you. Order ${number} is on its way.</p>`)}
    ${when(
      count() === 0,
      Message({ title: 'There is nothing in it yet', body: html`<p>Add a tea, and it shows up here.</p>` }),
      html`
        <ul>
          ${repeat(lines(), (line) => html`<li>${line.packets} × ${line.id}</li>`, { key: 'id' })}
        </ul>
        <button disabled=${order.pending()} @click=${order()}>Place the order</button>
        ${when(order.error(), (error) => html`<p role="alert">${error.message}</p>`)}
      `,
    )}
  `,
);
