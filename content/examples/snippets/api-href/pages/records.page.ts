import { definePage, html, repeat } from 'thane';
import { href } from 'thane/router';

const labels = ['Half/Moon', 'Salt & Vinegar', 'Zoë Records'];

export const LabelsPage = definePage(
  '/',
  () => html`
    <h1>Labels</h1>
    <ul>
      ${repeat(
        labels,
        (label) => html`
          <li>
            <a href=${href('/labels/:name', { name: label })}>${label}</a>, at
            <code>${href('/labels/:name', { name: label })}</code>
          </li>
        `,
        { key: (label) => label },
      )}
    </ul>
  `,
);

export const LabelPage = definePage(
  '/labels/:name',
  ({ route }) => html`
    <h1>${route.params.name}</h1>
    <p>Twelve records in the shop. <a href="/">All labels</a></p>
  `,
);
