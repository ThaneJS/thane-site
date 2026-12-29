import { definePage, html } from 'thane';

export const NotFoundPage = definePage(
  'notFound',
  ({ route }) => html`
    <h1>Nothing at this address</h1>
    <p><code>${route.path}</code> may have moved. <a href="/">Go to the library</a></p>
  `,
);

export const ErrorPage = definePage('error', ({ route }) => {
  const message = route.error instanceof Error ? route.error.message : String(route.error);
  return html`
    <h1>This page did not load</h1>
    <p role="alert">${message}</p>
    <button @click=${location.reload()}>Try again</button>
  `;
});
