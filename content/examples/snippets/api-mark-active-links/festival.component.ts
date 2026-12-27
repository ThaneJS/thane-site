import { css, defineComponent, html } from 'thane';

export const Festival = defineComponent(() => ({
  template: html`
    <nav aria-label="Days">
      <a href="/">Friday</a>
      <a href="/saturday">Saturday</a>
      <a href="/sunday">Sunday</a>
    </nav>
    <router-outlet></router-outlet>
  `,
  styles: css`
    nav {
      display: flex;
      margin-bottom: 16px;
      border-bottom: 1px solid var(--line);
    }
    nav > a {
      padding: 8px 16px;
      text-decoration: none;
    }
    nav > a[aria-current='page'] {
      border-bottom: 3px solid var(--accent-text);
      color: inherit;
      font-weight: 700;
    }
  `,
}));
