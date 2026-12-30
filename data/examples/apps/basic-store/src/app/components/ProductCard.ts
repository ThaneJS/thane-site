import { defineComponent, html, when } from 'thane';
import { href } from 'thane/router';
import type { Product } from '../models/Product.js';
import { add, quantityOf } from '../stores/Basket.js';
import { formatPrice } from '../services/Products.js';
import { ProductArt } from './ProductArt.js';
import styles from './ProductCard.css';

export const ProductCard = defineComponent<{ product: Product }>(({ props }) => ({
  template: html`
    <a href=${href('/products/:id', { id: props.product.id })}>
      ${ProductArt({ product: props.product })}
      <h2>${props.product.name}</h2>
    </a>
    <p>${formatPrice(props.product.price)} <small>${props.product.size}</small></p>
    <button aria-label="Add to basket: ${props.product.name}" @click=${add(props.product.id)}>Add to basket</button>
    ${when(quantityOf(props.product.id) > 0, html`<span class="held">${quantityOf(props.product.id)} in basket</span>`)}
  `,
  styles,
}));
