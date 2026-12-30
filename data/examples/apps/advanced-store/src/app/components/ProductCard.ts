import { defineComponent, html } from 'thane';
import { href } from 'thane/router';
import type { Product } from '../models/Product.js';
import { BasketButton } from './BasketButton.js';
import { PriceTag } from './PriceTag.js';
import { ProductArt } from './ProductArt.js';
import styles from './ProductCard.css';

export const ProductCard = defineComponent<{ product: Product }>(({ props }) => ({
  template: html`
    <a href=${href('/products/:id', { id: props.product.id })}>
      ${ProductArt({ product: props.product, moves: true })}
      <h2>${props.product.name}</h2>
    </a>
    <p>
      ${PriceTag({ pence: props.product.price, was: props.product.was })}
      <small class:few=${props.product.stock > 0 && props.product.stock < 5}>
        ${props.product.stock < 5 ? `${props.product.stock || 'None'} left` : props.product.size}
      </small>
    </p>
    ${BasketButton({ product: props.product })}
  `,
  styles,
}));
