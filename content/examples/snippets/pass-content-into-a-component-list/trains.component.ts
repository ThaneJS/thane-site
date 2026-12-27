import { defineComponent, html, repeat, type Fragment } from 'thane';

const Board = defineComponent<{ heading: string; rows: Fragment }>(
  ({ props }) => html`
    <h2>${props.heading}</h2>
    <ul>
      ${props.rows}
    </ul>
  `,
);

const trains = [
  { id: 'ic-14', to: 'Utrecht', at: '09:12', platform: 4 },
  { id: 'sp-88', to: 'Leiden', at: '09:15', platform: 1 },
  { id: 'ic-20', to: 'Zwolle', at: '09:31', platform: 7 },
];

export const Trains = defineComponent(
  () => html`
    ${Board({
      heading: 'Departures',
      rows: html`${repeat(
        trains,
        (train) => html`<li><time>${train.at}</time> <b>${train.to}</b>, platform ${train.platform}</li>`,
        { key: 'id' },
      )}`,
    })}
  `,
);
