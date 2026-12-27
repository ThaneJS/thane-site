import { defineComponent, html } from 'thane';

export const LemonPage = defineComponent(
  () => html`<h1>Lemon ice</h1><p>Three lemons, no cream. <a href="/sloe">Sloe ice</a></p>`,
);
export const SloePage = defineComponent(
  () => html`<h1>Sloe ice</h1><p>Pick them after the first frost. <a href="/">Lemon ice</a></p>`,
);
export const NotFound = defineComponent(() => html`<p>Sold out.</p>`);
