import { defineComponent, definePage, html, repeat } from 'thane';
import { href, setMeta } from 'thane/router';

const teas = [
  { id: 'assam', name: 'Assam', minutes: 4 },
  { id: 'sencha', name: 'Sencha', minutes: 2 },
];

export const TeasPage = defineComponent(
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
  ({ data }) => {
    setMeta({ title: data.name });
    return html`<h1>${data.name}</h1> <p>Brew it for ${data.minutes} minutes.</p>`;
  },
);
