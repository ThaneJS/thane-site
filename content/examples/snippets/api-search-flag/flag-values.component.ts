import { defineComponent, html, repeat } from 'thane';
import { searchFlag } from 'thane/router';

const inStock = searchFlag();

const rows = [
  { address: '/lamps?inStock', raw: '' },
  { address: '/lamps?inStock=1', raw: '1' },
  { address: '/lamps?inStock=no', raw: 'no' },
  { address: '/lamps?inStock=0', raw: '0' },
  { address: '/lamps?inStock=false', raw: 'false' },
  { address: '/lamps', raw: undefined },
];

export const FlagValues = defineComponent(
  () => html`
    <table>
      <tbody>
        ${repeat(
          rows,
          (row) => html`
            <tr>
              <td><code>${row.address}</code></td>
              <td>${inStock(row.raw) ? 'on' : 'off'}</td>
            </tr>
          `,
          { key: 'address' },
        )}
      </tbody>
    </table>
  `,
);
