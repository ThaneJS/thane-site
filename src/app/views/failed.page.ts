import { definePage, html } from 'thane';

/** What shows when a page could not be loaded. It comes with the app, as the network may be what failed */
export const FailedPage = definePage(
  'error',
  ({ route }) => html`
    <main id="main" style="max-width: 760px; margin: 0 auto; padding: 72px 24px" tabindex="-1">
      <h1>The page did not load</h1>
      <p>${route.error instanceof Error ? route.error.message : String(route.error)}</p>
      <p><button class="button primary" @click=${() => location.reload()}>Try again</button></p>
    </main>
  `,
);
