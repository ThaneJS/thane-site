import { css, defineComponent, html } from 'thane';

export const Shell = defineComponent(() => ({
  template: html`
    <header><a href="/">Tea shop</a> <a href="/account">Your account</a></header>
    <main><router-outlet></router-outlet></main>
  `,
  styles: css`
    header {
      display: flex;
      gap: 16px;
      margin-bottom: 20px;
    }
  `,
}));

export const HomePage = defineComponent(() => html`<h1>Tea shop</h1><p>This page has no menu at its side.</p>`);
export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
