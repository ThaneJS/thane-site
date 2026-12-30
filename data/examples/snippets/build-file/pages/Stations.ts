import { definePage, html, repeat } from 'thane';
import { listArticles, loadArticle } from 'thane/content';

export const StationsPage = definePage(
  '/',
  () => listArticles('/stations'),
  ({ data }) => html`
    <h1>Stations</h1>
    <ul>
      ${repeat(data, (one) => html`<li><a href=${one.path}>${one.title}</a>, ${one.height} m</li>`, { key: 'path' })}
    </ul>
  `,
);

export const StationPage = definePage(
  '/stations/:slug',
  loadArticle,
  ({ data }) => html`
    <p><a href="/">All stations</a></p>
    <h1>${data.title}</h1>
    ${data.body}
  `,
);
