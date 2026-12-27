import { defineComponent, html } from 'thane';

export const FrontPage = defineComponent(
  () => html`<h1>The Gazette</h1><p>In this issue: <a href="/storm">after the storm</a></p>`,
);
export const StormPage = defineComponent(
  () => html`<h1>After the storm</h1><p>The pier is open again. <a href="/">Front page</a></p>`,
);
export const NotFound = defineComponent(() => html`<p>That page was cut.</p>`);
