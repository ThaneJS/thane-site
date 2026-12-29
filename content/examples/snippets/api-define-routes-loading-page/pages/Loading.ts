import { css, definePage, html } from 'thane';

export const LoadingPage = definePage('loading', ({ route }) => ({
  template: html`<p role="status">Walking to ${route.title}…</p>`,
  styles: css`
    :host {
      padding: 20px 28px;
      border: 0;
      border-radius: 8px;
      background: #0a1ef5;
      color: #fff;
    }
  `,
}));
