import { css, defineComponent, html, when } from 'thane';
import { isActive } from 'thane/router';
import { ReportsMenu } from './reports-menu.component.js';

export const Shell = defineComponent(() => ({
  template: html`
    <header><a href="/">Office</a> <a href="/reports">Reports</a></header>
    <div class="columns">
      ${when(isActive('/reports/*'), ReportsMenu())}
      <main><router-outlet></router-outlet></main>
    </div>
  `,
  styles: css`
    header,
    .columns {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
    }
    reports-menu {
      width: 13rem;
    }
  `,
}));

export const HomePage = defineComponent(() => html`<h1>Office</h1><p>No menu here.</p>`);
export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
