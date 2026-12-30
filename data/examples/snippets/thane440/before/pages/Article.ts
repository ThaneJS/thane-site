import { definePage, html } from 'thane';
import { loadArticle } from 'thane/content';

export const ArticlePage = definePage(
  '/*',
  loadArticle,
  ({ data }) => html`
    <h1>${data.title}</h1>
    ${data.body}
  `,
);
