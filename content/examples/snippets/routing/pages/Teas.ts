import { definePage, html, repeat } from 'thane';
import { href } from 'thane/router';

const teas = [
  { id: 'assam', name: 'Assam', minutes: 4 },
  { id: 'sencha', name: 'Sencha', minutes: 2 },
];

export const TeasPage = definePage(
  '/',
  () => html`
    <h1>Teas</h1>
    <ul>
      ${repeat(teas, (tea) => html`<li><a href=${href('/teas/:id', { id: tea.id })}>${tea.name}</a></li>`, { key: 'id' })}
    </ul>
  `,
);

export const TeaPage = definePage(
  '/teas/:id',
  async ({ params }) => teas.find((tea) => tea.id === params.id) ?? null,
  ({ data }) => html`
    <h1>${data.name}</h1>
    <p>Leave it for ${data.minutes} minutes.</p>
  `,
);
