import { css, defineComponent, definePage, html } from 'thane';
import { currentPath } from 'thane/router';

export const Shell = defineComponent(() => ({
  template: html`
    <nav aria-label="Walks">
      <a href="/">All walks</a>
      <a href="/walks/ridge">Ridge</a>
      <a href="/hikes/canal">Canal, by its old address</a>
      <a href="/walks/coast">Coast, which is gone</a>
    </nav>
    <p><code>${currentPath()}</code></p>
    <router-outlet></router-outlet>
  `,
  styles: css`
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 16px;
      margin-bottom: 12px;
    }
  `,
}));

export const NotFound = definePage('notFound', ({ route }) => html`<p>There is no walk at ${route.path}.</p>`);
