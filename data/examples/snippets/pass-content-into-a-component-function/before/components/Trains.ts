import { defineComponent, html, repeat, type Fragment } from 'thane';

type Train = { id: string; to: string };
type BoardProps = { trains: Train[]; row: (train: Train) => Fragment };

const Board = defineComponent<BoardProps>(
  ({ props }) => html`
    <ul>
      ${repeat(props.trains, (train) => html`<li>${props.row(train)}</li>`, { key: 'id' })}
    </ul>
  `,
);

const trains = [
  { id: 'ic-14', to: 'Utrecht' },
  { id: 'sp-88', to: 'Leiden' },
];

export const Trains = defineComponent(() => html`${Board({ trains, row: (train) => html`<b>${train.to}</b>` })}`);
