import { definePage, html, repeat } from 'thane';
import { listArticles, loadArticle } from 'thane/content';

export const GuidesPage = definePage(
  '/',
  () => listArticles('/guides'),
  ({ data }) => html`
    <h1>Guides</h1>
    <ul>
      ${repeat(data, (one) => html`<li><a href=${one.path}>${one.title}</a></li>`)}
    </ul>
  `,
);

export const GuidePage = definePage(
  '/guides/*',
  loadArticle,
  ({ data }) => html`
    <p><a href="/">All guides</a></p>
    <h1>${data.title}</h1>
    ${data.body}
  `,
);
