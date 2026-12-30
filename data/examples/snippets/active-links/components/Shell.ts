import { css, defineComponent, html } from 'thane';
import { isActive } from 'thane/router';

export const Shell = defineComponent(() => ({
  template: html`
    <nav aria-label="Main">
      <a href="/">Studio</a>
      <a href="/work" class:within=${isActive('/work/*')}>Work</a>
      <a href="/contact">Contact</a>
    </nav>
    <router-outlet></router-outlet>
  `,
  styles: css`
    nav {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
      border-bottom: 1px solid var(--line);
    }
    nav > a {
      padding: 6px 0;
      border-bottom: 3px solid transparent;
      color: var(--quiet);
      text-decoration: none;
    }
    nav > a[aria-current='page'],
    nav > a.within {
      border-color: var(--accent-text);
      color: var(--ink);
    }
  `,
}));

export const HomePage = defineComponent(() => html`<h1>Two potters and a kiln</h1>`);
export const ContactPage = defineComponent(() => html`<h1>Contact</h1><p>The studio is open on Saturdays.</p>`);
export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
