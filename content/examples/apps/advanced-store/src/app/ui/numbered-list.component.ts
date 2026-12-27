import { defineComponent, effect, html, onCleanup, ref, repeat, signal, untrack, type Signal } from 'thane';
import { href } from 'thane/router';
import type { Product } from '../models/product.model.js';
import { change, quantityOf } from '../services/basket.store.js';
import { formatPrice } from '../services/price.js';
import { setSale } from '../services/products.store.js';
import styles from './numbered-list.component.css';

interface Row {
  product: Product;
  inBasket: number;
}

/**
 * The 10,000 pieces, a row for each. Thane has no virtual list: every row is in the document, and
 * `content-visibility` in the stylesheet has the browser skip the ones that are off the screen.
 */
export const NumberedList = defineComponent<{ products: Product[] }>(({ props }) => {
  const list = ref<HTMLUListElement>();
  const touched = signal(0);
  const all = signal(0);

  // Each row is a signal of its own, so a change of one piece is written to one row of the page. The server answers with
  // new objects each time: a row's signal is written only when the row has something else to show
  // covers: Fine control: reads that are not followed, so that writing a row does not start the effect again [untrack]
  const known = new Map<string, Signal<Row>>();
  const rows = signal<Signal<Row>[]>([]);
  effect(() => {
    const next = props.products.map((product) => {
      const inBasket = quantityOf(product.id);
      const row = known.get(product.id);
      if (!row) {
        const made = signal<Row>({ product, inBasket });
        known.set(product.id, made);
        return made;
      }
      const shown = untrack(() => row());
      if (shown.inBasket !== inBasket || shown.product.price !== product.price) row({ product, inBasket });
      return row;
    });
    rows(next);
  });

  return {
    template: html`
      <div class="tools">
        <p role="status">
          Elements in the list: ${all().toLocaleString('en-GB')}. Touched by the last change:
          <b>${touched().toLocaleString('en-GB')}</b>
        </p>
        <button class="quiet" @click=${setSale(true)}>10% off every tenth</button>
        <button class="quiet" @click=${setSale(false)}>End the sale</button>
      </div>
      <ul ${list}>
        ${repeat(
          rows(),
          // The key is what a row is known by. Sorted, a row is moved, and not made again
          // covers: Large lists: 10,000 keyed rows [repeat]
          (row) => html`
            <li>
              <i style="background: ${row().product.art.glaze}"></i>
              <a href=${href('/products/:id', { id: row().product.id })}>${row().product.name}</a>
              <span class:sale=${row().product.was !== undefined}>${formatPrice(row().product.price)}</span>
              <button
                class="quiet"
                aria-label="Add to basket: ${row().product.name}"
                disabled=${row().inBasket >= row().product.stock}
                @click=${change(row().product, row().inBasket + 1)}
              >
                ${row().product.stock === 0 ? 'Sold out' : row().inBasket ? `${row().inBasket} in basket` : 'Add'}
              </button>
            </li>
          `,
          { key: (row) => row().product.id },
        )}
      </ul>
    `,
    styles,
    // The browser tells which nodes a change touched: rows that came, went or moved, and elements that were written to
    // covers: Large lists: a counter of the DOM nodes that were touched [ref]
    onMount: () => {
      const observer = new MutationObserver((records) => {
        const nodes = new Set<Node | null>();
        for (const { type, target, addedNodes, removedNodes } of records) {
          if (type === 'characterData') nodes.add(target.parentNode);
          else if (type === 'attributes' || target !== list.el) nodes.add(target);
          else for (const node of [...addedNodes, ...removedNodes]) nodes.add(node);
        }
        touched(nodes.size);
        all(list.el.getElementsByTagName('*').length);
      });
      observer.observe(list.el, { childList: true, subtree: true, characterData: true, attributes: true });
      all(list.el.getElementsByTagName('*').length);
      onCleanup(() => observer.disconnect());
    },
  };
});
