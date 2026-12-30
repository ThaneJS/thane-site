import { defineComponent, html } from 'thane';
import { basket } from '../stores/Basket.js';

export const Shell = defineComponent(
  () => html`
    <nav aria-label="Main"><a href="/">Teas</a> <a href="/basket">Basket (${basket().length})</a></nav>
    <main><router-outlet></router-outlet></main>
  `,
);

export const NotFound = defineComponent(() => html`<h1>No such page</h1>`);
