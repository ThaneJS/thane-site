import { defineComponent, html, repeat } from 'thane';
import { searchString } from 'thane/router';

const optional = searchString();
const withFallback = searchString('everything');

const rows = [
  { address: '/plants?q=fern', raw: 'fern' },
  { address: '/plants?q=', raw: '' },
  { address: '/plants', raw: undefined },
];

const shown = (value: string | undefined): string => (value === undefined ? 'undefined' : `'${value}'`);

export const SearchTerms = defineComponent(
  () => html`
    <table>
      <thead>
        <tr><th>Address</th><th>searchString()</th><th>searchString('everything')</th></tr>
      </thead>
      <tbody>
        ${repeat(
          rows,
          (row) => html`
            <tr>
              <td><code>${row.address}</code></td>
              <td>${shown(optional(row.raw))}</td>
              <td>${shown(withFallback(row.raw))}</td>
            </tr>
          `,
          { key: 'address' },
        )}
      </tbody>
    </table>
  `,
);
