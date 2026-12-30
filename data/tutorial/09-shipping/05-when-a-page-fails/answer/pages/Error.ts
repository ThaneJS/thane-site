import { definePage, html } from 'thane';

export const ErrorPage = definePage(
  'error',
  ({ route }) => html`
    <h1>This page did not load</h1>
    <p role="alert">${route.error instanceof Error ? route.error.message : String(route.error)}</p>
    <p><a href="/">See our teas</a></p>
  `,
);
