import { definePage, html, repeat, when } from 'thane';
import { href } from 'thane/router';
import { deliveryPrice } from '../models/Basket.js';
import { basket, change, count, emptyBasket, lines, quantityOf, subtotal } from '../stores/Basket.js';
import type { Product } from '../models/Product.js';
import { formatPrice } from '../services/Price.js';
import { confirm } from '../components/Confirm.js';
import { focusHeading, PageHeading } from '../components/PageHeading.js';
import { PriceTag } from '../components/PriceTag.js';
import { ProductArt } from '../components/ProductArt.js';
import { Stepper } from '../components/Stepper.js';
import { Totals } from '../components/Totals.js';
import styles from './Basket.css';

export const BasketPage = definePage('/basket', () => {
  // The button that was pressed goes with its line, so the focus is given a place that stays
  const remove = (product: Product): void => {
    void change(product, 0);
    focusHeading();
  };
  const empty = async (): Promise<void> => {
    const yes = await confirm({
      title: 'Empty the basket?',
      text: `This takes out everything in it, for ${formatPrice(subtotal())}.`,
      yes: 'Empty it',
    });
    if (yes) await emptyBasket();
  };

  return {
    template: html`
      ${PageHeading({ text: 'Your basket' })}
      ${when(
        basket,
        when(
          count() === 0,
          html`<p class="none">It is empty. <a href="/">See the pieces</a></p>`,
          html`
            <div class="columns">
              <ul>
                ${repeat(
                  lines(),
                  (line) => html`
                    <li>
                      ${ProductArt({ product: line.product })}
                      <div class="name">
                        <h2><a href=${href('/products/:id', { id: line.id })}>${line.product.name}</a></h2>
                        ${PriceTag({ pence: line.product.price, was: line.product.was })}
                      </div>
                      ${Stepper({
                        name: line.product.name,
                        value: quantityOf(line.id),
                        max: line.product.stock,
                        onChange: (quantity) =>
                          quantity > 0 ? void change(line.product, quantity) : remove(line.product),
                      })}
                      <b>${formatPrice(line.quantity * line.product.price)}</b>
                      <button class="quiet" aria-label="Remove ${line.product.name}" @click=${remove(line.product)}>
                        Remove
                      </button>
                    </li>
                  `,
                  { key: 'id' },
                )}
              </ul>
              <section aria-label="Total">
                ${Totals({
                  count: count(),
                  subtotal: subtotal(),
                  delivery: deliveryPrice('standard', subtotal()),
                })}
                <a class="button" href="/checkout">Check out</a>
                <button class="quiet" @click=${empty}>Empty the basket</button>
                <p class="saving">${change.pending() || emptyBasket.pending() ? 'Saving…' : ''}</p>
              </section>
            </div>
          `,
        ),
        {
          loading: html`<p class="none">Fetching your basket…</p>`,
          failed: html`
            <p class="none" role="alert">
              ${basket.error()?.message}. <button class="quiet" @click=${basket.reload()}>Try again</button>
            </p>
          `,
        },
      )}
    `,
    styles,
  };
});
