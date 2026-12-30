import { definePage, html, repeat } from 'thane';
import { listArticles, loadArticle } from 'thane/content';

export const NewsPage = definePage(
  '/',
  () => listArticles('/news'),
  ({ data }) => html`
    <h1>News</h1>
    <ul>
      ${repeat(data, (one) => html`<li><a href=${one.path}>${one.title}</a></li>`)}
    </ul>
  `,
);

export const StoryPage = definePage(
  '/news/:slug',
  loadArticle,
  ({ data }) => html`
    <h1>${data.title}</h1>
    ${data.body}
  `,
);
