import { definePage, html, repeat } from 'thane';
import { filesIn } from 'thane/build';

const news = filesIn('content/news/*.md');

export const NewsPage = definePage(
  '/',
  () => html`
    <h1>News</h1>
    <ul>
      ${repeat(news, (one) => html`<li>${one.path}</li>`)}
    </ul>
  `,
);
