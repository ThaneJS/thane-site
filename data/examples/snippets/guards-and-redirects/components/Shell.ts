import { css, defineComponent, html } from 'thane';
import { currentPath } from 'thane/router';
import { basket } from '../stores/Basket.js';

export const Shell = defineComponent(() => ({
  template: html`
    <nav aria-label="Main">
      <a href="/">Menu</a>
      <a href="/checkout">Checkout</a>
      <a href="/pay">Old checkout link</a>
      <a href="/receipt/31">Old receipt link</a>
    </nav>
    <p>You are at <code>${currentPath()}</code></p>
    <router-outlet></router-outlet>
  `,
  styles: css`
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 12px;
    }
  `,
}));

export const MenuPage = defineComponent(
  () => html`
    <h1>Menu</h1>
    <button @click=${basket([...basket(), 'Flat white'])}>Add a flat white</button>
    <button class="quiet" @click=${basket([])}>Empty the basket</button>
    <p>In the basket: ${basket().length}</p>
  `,
);

export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
