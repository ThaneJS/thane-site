import { defineComponent, html, repeat } from 'thane';
import { ReturnList } from './returns.component.js';

const orders = [
  { id: 'A-118', customer: 'Ines Duarte' },
  { id: 'A-119', customer: 'Tomasz Nowak' },
];

const Row = defineComponent<{ id: string; customer: string }>(
  ({ props }) => html`<span>${props.id} for ${props.customer}</span>`,
);

export const OrderDesk = defineComponent(
  () => html`
    <h2>To pack</h2>
    <ul>
      ${repeat(orders, (order) => html`<li>${Row({ id: order.id, customer: order.customer })}</li>`, { key: 'id' })}
    </ul>
    ${ReturnList()}
  `,
);
