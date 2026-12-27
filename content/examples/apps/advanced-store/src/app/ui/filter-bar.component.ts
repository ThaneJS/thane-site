import { defineComponent, effect, html, linked, onCleanup, ref, repeat, when } from 'thane';
import { CATEGORIES } from '../models/product.model.js';
import { onKeys } from '../services/keys.js';
import {
  applyFilters,
  category,
  filtered,
  inStock,
  MAX_PRICE,
  maxPrice,
  numbered,
  query,
  sort,
  SORTS,
} from '../services/products.store.js';
import styles from './filter-bar.component.css';

const optionsOf = (names: Record<string, string>) => Object.entries(names).map(([id, name]) => ({ id, name }));

export const FilterBar = defineComponent(() => {
  const search = ref<HTMLInputElement>();

  // What is in the field, which runs ahead of the search. It starts from the search, and is the search again when that
  // changes from elsewhere: a link, "back", or the button that clears the filters
  const typed = linked(() => query());
  // Thane has no debounce of its own: the pattern is a timer in an effect. Each key starts the effect again, which
  // clears the timer of the key before
  // covers: Search and filters: a debounced search [linked, effect, onCleanup]
  effect(() => {
    const text = typed();
    const timer = setTimeout(() => query(text), 250);
    onCleanup(() => clearTimeout(timer));
  });

  return {
    template: html`
      <form role="search" aria-label="Pieces" @submit.prevent=${query(typed())}>
        <div class="search">
          <label for="q">Search</label>
          <input id="q" ${search} type="search" autocomplete="off" placeholder="Bowl" bind:value=${typed} />
        </div>
        <div>
          <label for="category">Show</label>
          <select id="category" bind:value=${category}>
            ${repeat(optionsOf(CATEGORIES), (one) => html`<option value=${one.id}>${one.name}</option>`, { key: 'id' })}
          </select>
        </div>
        <div>
          <label for="sort">Sort by</label>
          <select id="sort" bind:value=${sort}>
            ${repeat(optionsOf(SORTS), (one) => html`<option value=${one.id}>${one.name}</option>`, { key: 'id' })}
          </select>
        </div>
        <div>
          <label for="max">Up to £${maxPrice()}</label>
          <input id="max" type="range" min="15" max=${MAX_PRICE} step="5" bind:value=${maxPrice} />
        </div>
        <label class="tick"><input type="checkbox" bind:checked=${inStock} /> In stock</label>
        <label class="tick"><input type="checkbox" role="switch" bind:checked=${numbered} /> All 10,000</label>
        ${when(
          filtered(),
          html`<button type="button" class="quiet" @click=${applyFilters({ numbered: numbered() })}>Clear</button>`,
        )}
      </form>
    `,
    styles,
    onMount: () => onKeys({ '/': () => search.el.focus() }),
  };
});
