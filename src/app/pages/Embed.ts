import { definePage, html } from 'thane';
import { loadArticle } from 'thane/content';
import styles from './Embed.css';

/** One example without the site around it, for a frame on another site: `/embed?example=counter` */
export const EmbedPage = definePage(
  '/embed',
  ({ search }) => loadArticle({ pattern: '/*', path: `/examples/snippets/${search.example || 'counter'}` }),
  ({ data }) => ({
    template: html`
      <main id="main">
        <h1 class="visually-hidden">${data.title}</h1>
        ${data.body}
      </main>
    `,
    styles,
  }),
);
