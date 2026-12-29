import { defineComponent, html } from 'thane';

export const HarvestPage = defineComponent(
  () => html`<h1>The harvest supper</h1><p>Bring a plate. Next: <a href="/tides">spring tides</a></p>`,
);
export const TidesPage = defineComponent(
  () => html`<h1>Spring tides</h1><p>Move the boats. Before: <a href="/">the supper</a></p>`,
);
export const NotFound = defineComponent(() => html`<p>That page was cut.</p>`);
