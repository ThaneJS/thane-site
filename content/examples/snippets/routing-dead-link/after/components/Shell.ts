import { defineComponent, html } from 'thane';

export const Shell = defineComponent(
  () => html`
    <nav aria-label="Main"><a href="/">The pool</a> <a href="/opening-hours">Opening hours</a></nav>
    <router-outlet></router-outlet>
  `,
);

export const Welcome = defineComponent(() => html`<p>Two lanes are free this morning.</p>`);
export const Hours = defineComponent(() => html`<p>Open from 6:30 to 21:00.</p>`);
export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
