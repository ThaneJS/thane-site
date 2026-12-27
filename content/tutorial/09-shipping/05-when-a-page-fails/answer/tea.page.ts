import { definePage, html, when } from 'thane';
import { setMeta } from 'thane/router';
import { fetchTea } from './api.js';
import { addToBasket } from './basket.store.js';
import { formatPrice } from './format-price.js';

export const TeaPage = definePage(
  '/teas/:id',
  ({ params }, signal) => fetchTea(params.id, signal),
  ({ data }) => {
    setMeta({ title: data.name, description: data.about });
    return html`
      <h1>${data.name}</h1>
      <p>${data.origin}, ${formatPrice(data.price)} for a packet of 100 g</p>
      <p>${data.about}</p>
      ${when(
        data.stock > 0,
        html`<p><button @click=${addToBasket(data.id, 1)}>Add to basket</button></p>`,
        html`<p><em>Sold out</em></p>`,
      )}
      <p><a href="/">All teas</a></p>
    `;
  },
);
