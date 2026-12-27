import { defineComponent, html, repeat, when } from 'thane';
import { count, delivery, lines, setQuantity, subtotal, total } from '../services/basket.store.js';
import { formatPrice } from '../services/products.js';
import { ProductArt } from '../ui/product-art.component.js';
import styles from './basket.page.css';

export const BasketPage = defineComponent(() => ({
  template: html`
    <h1>Your basket</h1>
    ${when(
      count() === 0,
      html`<p>It is empty. <a href="/">See the pieces</a></p>`,
      html`
        <div class="columns">
          <ul>
            ${repeat(
              lines(),
              (line) => html`
                <li>
                  ${ProductArt({ product: line.product })}
                  <div>
                    <h2>${line.product.name}</h2>
                    <p>${formatPrice(line.product.price)} each</p>
                  </div>
                  <div class="quantity" role="group" aria-label="Quantity of ${line.product.name}">
                    <button aria-label="One less" @click=${setQuantity(line.id, line.quantity - 1)}>−</button>
                    <output>${line.quantity}</output>
                    <button aria-label="One more" @click=${setQuantity(line.id, line.quantity + 1)}>+</button>
                  </div>
                  <b>${formatPrice(line.quantity * line.product.price)}</b>
                  <button aria-label="Remove ${line.product.name}" @click=${setQuantity(line.id, 0)}> Remove </button>
                </li>
              `,
              { key: 'id' },
            )}
          </ul>
          <dl>
            <dt>${count()} ${count() === 1 ? 'piece' : 'pieces'}</dt>
            <dd>${formatPrice(subtotal())}</dd>
            <dt>Delivery</dt>
            <dd>${delivery() === 0 ? 'Free' : formatPrice(delivery())}</dd>
            <dt class="total">Total</dt>
            <dd class="total">${formatPrice(total())}</dd>
          </dl>
        </div>
      `,
    )}
  `,
  styles,
}));
