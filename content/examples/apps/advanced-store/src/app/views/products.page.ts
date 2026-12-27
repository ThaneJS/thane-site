import { definePage, effect, html, repeat, when } from 'thane';
import { href } from 'thane/router';
import { pieceOf } from '../models/product.model.js';
import { pieces } from '../services/price.js';
import { applyFilters, filters, products } from '../services/products.store.js';
import { FilterBar } from '../ui/filter-bar.component.js';
import { NumberedList } from '../ui/numbered-list.component.js';
import { PageHeading } from '../ui/page-heading.component.js';
import { ProductCard } from '../ui/product-card.component.js';
import styles from './products.page.css';

export const ProductsPage = definePage('/', ({ route }) => {
  // The address is where the filters come from as the page opens, and follows them from then on: a filtered list can be
  // shared, and survives a reload. navigate() would mount the page again for each letter
  // covers: Search and filters: the address follows the filters [effect, href]
  applyFilters(route.search);
  effect(() => history.replaceState(history.state, '', href('/', filters())));

  return {
    template: html`
      ${PageHeading({ text: 'Stoneware for the table' })}
      <p>Thrown and glazed by hand. Delivery is free from £60.</p>
      ${FilterBar()}
      <p class="state" role="status">
        ${products.loading() ? 'Looking…' : products.error() ? '' : pieces(products()?.length ?? 0)}
      </p>
      ${when(
        products.error(),
        // Here for every failure. The `failed` template below shows only when there is nothing to show for the filters:
        // when the same pieces are read again, after a sale, and that fails, those on the page stay
        (error) => html`
          <p class="failed" role="alert">
            ${error.message}. <button class="quiet" @click=${products.reload()}>Try again</button>
          </p>
        `,
      )}
      ${when(
        products,
        (found) =>
          when(
            // What was found says which list it is: the switch is ahead of it while the 10,000 load
            found.some(({ id }) => pieceOf(id) !== id),
            NumberedList({ products: found }),
            html`
              <ul class="grid" class:stale=${products.loading()}>
                ${repeat(found, (product) => html`<li>${ProductCard({ product })}</li>`, {
                  key: 'id',
                  empty: html`<li class="none">No piece is like that. Clear the filters to see all of them.</li>`,
                })}
              </ul>
            `,
          ),
        {
          // covers: Loaded data: loading, empty and failed states, with a retry [when]
          loading: html`
            <ul class="grid" aria-hidden="true">
              ${repeat(
                Array.from({ length: 12 }, (_, index) => index),
                () => html`<li class="blank"></li>`,
              )}
            </ul>
          `,
          failed: html`<p class="none">The pieces are here again when the shop answers.</p>`,
        },
      )}
    `,
    styles,
  };
});
