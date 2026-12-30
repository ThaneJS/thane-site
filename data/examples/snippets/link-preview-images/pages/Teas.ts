import { defineComponent, definePage, html, repeat } from 'thane';
import { href, setMeta } from 'thane/router';
import { PreviewTags } from '../components/PreviewTags.js';

const teas = [
  { id: 'assam', name: 'Assam', summary: 'A strong cup in four minutes.' },
  { id: 'sencha', name: 'Sencha', summary: 'Two minutes at 75 °C.' },
];

export const TeasPage = defineComponent(
  () => html`
    <h1>Teas</h1>
    <ul>
      ${repeat(teas, (tea) => html`<li><a href=${href('/teas/:id', { id: tea.id })}>${tea.name}</a></li>`, { key: 'id' })}
    </ul>
    ${PreviewTags()}
  `,
);

export const TeaPage = definePage(
  '/teas/:id',
  async ({ params }) => teas.find((tea) => tea.id === params.id) ?? null,
  ({ data }) => {
    setMeta({
      title: data.name,
      description: data.summary,
      image: { url: `/previews/${data.id}.png`, alt: `A tin of ${data.name}`, width: 1200, height: 630 },
    });
    return html`
      <h1>${data.name}</h1>
      <p>${data.summary} <a href="/">All teas</a></p>
      ${PreviewTags()}
    `;
  },
);

export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
