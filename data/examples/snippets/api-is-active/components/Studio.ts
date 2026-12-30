import { css, defineComponent, html } from 'thane';
import { isActive } from 'thane/router';

export const Studio = defineComponent(() => ({
  template: html`
    <nav aria-label="Main">
      <a href="/" class:here=${isActive('/')}>Studio</a>
      <a href="/work" class:here=${isActive('/work/*')}>Work</a>
    </nav>
    <router-outlet></router-outlet>
  `,
  styles: css`
    nav {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }
    .here {
      color: inherit;
      font-weight: 700;
      text-decoration-thickness: 3px;
    }
  `,
}));
