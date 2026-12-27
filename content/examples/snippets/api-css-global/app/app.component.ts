import { css, defineComponent, html } from 'thane';

export const App = defineComponent(() => ({
  template: html`<h1>Harbour library</h1>`,
  styles: css`
    h1 {
      color: var(--accent);
    }
  `,
}));
