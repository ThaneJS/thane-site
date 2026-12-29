import { defineComponent, definePage, html } from 'thane';

export const Shell = defineComponent(
  () => html`
    <nav aria-label="Main"><a href="/">Concerts</a></nav>
    <router-outlet></router-outlet>
  `,
);

export const NotFound = definePage('notFound', ({ route }) => html`<p>There is nothing at ${route.path}.</p>`);

export const Failed = definePage(
  'error',
  ({ route }) => html`<p role="alert">${route.error instanceof Error ? route.error.message : 'It did not load.'}</p>`,
);
