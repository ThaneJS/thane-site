import { defineComponent, html } from 'thane';

export const Shell = defineComponent(
  () => html`
    <nav aria-label="Main"><a href="/">Museum of maps</a> <a href="/opening-hours">Opening hours</a></nav>
    <router-outlet></router-outlet>
  `,
);

export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
