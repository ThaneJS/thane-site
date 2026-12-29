import { defineComponent, html } from 'thane';

export const Shell = defineComponent(
  () => html`
    <nav aria-label="Main"><a href="/">All teas</a></nav>
    <router-outlet></router-outlet>
  `,
);

export const NotFound = defineComponent(() => html`<p>We have no such tea.</p>`);
