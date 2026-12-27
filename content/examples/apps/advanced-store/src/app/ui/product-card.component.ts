import { defineComponent, html } from 'thane';
import { href } from 'thane/router';
import type { Product } from '../models/product.model.js';
import { BasketButton } from './basket-button.component.js';
import { PriceTag } from './price-tag.component.js';
import { ProductArt } from './product-art.component.js';
import styles from './product-card.component.css';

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
