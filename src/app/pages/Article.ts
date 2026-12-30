import { definePage, html } from 'thane';
import { loadArticle } from 'thane/content';
import { ArticleView } from '../components/ArticleView.js';
import { loadSiteData } from '../services/SiteData.js';

/** Every page of text: `content/docs/guide/signals.md` is /docs/guide/signals */
export const ArticlePage = definePage(
  '/*',
  async (route) => {
    const [page, about] = await Promise.all([loadArticle(route), loadSiteData()]);
    return page && { page, about };
  },
  ({ data }) => html`${ArticleView({ page: data.page, about: data.about })}`,
);
