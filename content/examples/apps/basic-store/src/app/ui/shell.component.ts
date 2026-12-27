import { defineComponent, html, when } from 'thane';
import { count } from '../services/basket.store.js';
import styles from './shell.component.css';

export const Shell = defineComponent(() => ({
  template: html`
    <header>
      <a class="brand" href="/">Marl</a>
      <nav aria-label="Main">
        <a href="/">Shop</a>
        <a href="/basket">Basket ${when(count() > 0, html`<b class="count">${count()}</b>`)}</a>
      </nav>
    </header>
    <main><router-outlet></router-outlet></main>
    <footer>Marl is an example shop. Nothing in it is for sale.</footer>
  `,
  styles,
}));
