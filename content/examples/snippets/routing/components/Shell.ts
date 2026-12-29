import { defineComponent, html } from 'thane';

export const Shell = defineComponent(
  () => html`
    <nav aria-label="Main"><a href="/">All teas</a> <a href="/teas/oolong">Oolong, which is sold out</a></nav>
    <router-outlet></router-outlet>
  `,
);

export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
