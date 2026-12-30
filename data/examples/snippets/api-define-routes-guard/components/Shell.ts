import { css, defineComponent, html } from 'thane';

export const Shell = defineComponent(() => ({
  template: html`
    <nav aria-label="Main"><a href="/">The mill</a>, <a href="/orders">orders</a></nav>
    <router-outlet></router-outlet>
  `,
  styles: css`
    router-outlet {
      display: block;
      margin-top: 16px;
    }
  `,
}));

export const Welcome = defineComponent(() => html`<h1>The mill</h1><p>Flour, ground on Tuesdays.</p>`);
export const NotFound = defineComponent(() => html`<p>There is no such page.</p>`);
