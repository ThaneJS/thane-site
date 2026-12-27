import { defineComponent, html, repeat, type Fragment } from 'thane';

const Board = defineComponent<{ rows: Fragment }>(
  ({ props }) => html`
    <ul>
      ${props.rows}
    </ul>
  `,
);

const trains = [
  { id: 'ic-14', to: 'Utrecht' },
  { id: 'sp-88', to: 'Leiden' },
];

export const Trains = defineComponent(
  () => html`${Board({ rows: html`${repeat(trains, (train) => html`<li><b>${train.to}</b></li>`, { key: 'id' })}` })}`,
);
