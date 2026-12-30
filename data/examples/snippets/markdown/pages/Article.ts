import { css, definePage, html, repeat, when } from 'thane';
import { listArticles, loadArticle } from 'thane/content';

export const ArticlePage = definePage(
  '/*',
  async (route) => {
    const article = await loadArticle(route);
    return article && { article, recipes: await listArticles('/recipes') };
  },
  ({ data: { article, recipes } }) => ({
    template: html`
      <nav>
        <a href="/">Start</a>
        ${repeat(recipes, (one) => html`<a href=${one.path}>${one.title}</a>`, { key: 'path' })}
      </nav>
      <h1>${article.title}</h1>
      ${when(!!article.hours, html`<p>Takes ${article.hours} hours.</p>`)} ${article.body}
    `,
    styles: css`
      nav {
        display: flex;
        gap: 16px;
        margin-bottom: 12px;
      }
    `,
  }),
);
