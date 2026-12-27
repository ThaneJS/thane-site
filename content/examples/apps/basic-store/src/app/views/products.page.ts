import { css, defineComponent, html, repeat } from 'thane';
import { products } from '../services/products.js';
import { ProductCard } from '../ui/product-card.component.js';

export const ProductsPage = defineComponent(() => ({
  template: html`
    <h1>Stoneware for the table</h1>
    <p>${products.length} pieces, thrown and glazed by hand. Delivery is free from £60.</p>
    <ul>
      ${repeat(products, (product) => html`<li>${ProductCard({ product })}</li>`, { key: 'id' })}
    </ul>
  `,
  styles: css`
    h1 {
      margin-bottom: 8px;
      font-size: clamp(2rem, 6vw, 3.25rem);
    }
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(210px, 45%), 1fr));
      gap: 32px 20px;
      margin: 32px 0 0;
      padding: 0;
      list-style: none;
    }
  `,
}));
