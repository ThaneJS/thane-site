import { definePage, html, when } from 'thane';
import { navigateBack, setMeta } from 'thane/router';
import { request } from '../backend/request.js';
import { CATEGORIES, pieceOf, type Category, type Product } from '../models/product.model.js';
import { quantityOf } from '../services/basket.store.js';
import { BasketButton } from '../ui/basket-button.component.js';
import { cameFromShop, PageHeading } from '../ui/page-heading.component.js';
import { PriceTag } from '../ui/price-tag.component.js';
import { ProductArt } from '../ui/product-art.component.js';
import styles from './product.page.css';

export const ProductPage = definePage(
  '/products/:id',
  // The page shows when this is done: the page before it stays until then, under a bar. `null` is the not-found route,
  // and a throw the error route
  // covers: Routing: typed parameters, and data that a page waits for [definePage]
  async ({ params }, signal) => {
    const response = await request(`/products/${encodeURIComponent(params.id)}`, { signal });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(await response.text());
    return (await response.json()) as Product;
  },
  ({ data }) => {
    const image = `/previews/${pieceOf(data.id)}.png`;
    // covers: Head data: a product's own title, preview image and structured data [setMeta]
    setMeta({
      title: data.name,
      description: data.description,
      image: { url: image, alt: data.name, width: 1200, height: 630 },
      type: 'product',
      colour: data.art.glaze,
      amount: (data.price / 100).toFixed(2),
      currency: 'GBP',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        'name': data.name,
        'description': data.description,
        'image': `https://marl.example${image}`,
        'offers': {
          '@type': 'Offer',
          'price': (data.price / 100).toFixed(2),
          'priceCurrency': 'GBP',
          'availability': `https://schema.org/${data.stock > 0 ? 'InStock' : 'OutOfStock'}`,
        },
      },
    });
    // A visitor who came by a link from elsewhere has no list to go back to
    const inShop = cameFromShop();

    return {
      template: html`
        ${when(
          inShop,
          // "Back" finds the list as it was left: its filters are in its address, and its scroll position is restored
          // covers: Routing: back to where the visitor was [navigateBack]
          html`<button class="quiet" @click=${navigateBack}>Back</button>`,
          html`<a class="button" href="/">See all pieces</a>`,
        )}
        <article>
          ${ProductArt({ product: data, moves: true })}
          <div class="facts">
            ${PageHeading({ text: data.name })} ${PriceTag({ pence: data.price, was: data.was })}
            <p>${data.description}</p>
            <dl>
              <dt>Size</dt>
              <dd>${data.size}</dd>
              <dt>Kind</dt>
              <dd>${CATEGORIES[data.category as Category]}</dd>
              <dt>In stock</dt>
              <dd>${data.stock}</dd>
            </dl>
            ${BasketButton({ product: data })}
            ${when(quantityOf(data.id) > 0, html`<p><a href="/basket">See your basket</a></p>`)}
          </div>
        </article>
      `,
      styles,
    };
  },
);
