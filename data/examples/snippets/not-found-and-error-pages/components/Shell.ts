import { css, defineComponent, html, repeat } from 'thane';
import { href } from 'thane/router';

const links = [
  { id: 'middlemarch', label: 'Middlemarch' },
  { id: 'lost', label: 'A book it does not have' },
  { id: 'atlas', label: 'A book that fails to load' },
];

export const Shell = defineComponent(() => ({
  template: html`
    <nav aria-label="Main">
      <a href="/">Library</a>
      ${repeat(links, (link) => html`<a href=${href('/books/:id', { id: link.id })}>${link.label}</a>`, { key: 'id' })}
    </nav>
    <router-outlet></router-outlet>
  `,
  styles: css`
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 20px;
    }
  `,
}));

export const HomePage = defineComponent(() => html`<h1>Library</h1><p>Open each of the three links.</p>`);
