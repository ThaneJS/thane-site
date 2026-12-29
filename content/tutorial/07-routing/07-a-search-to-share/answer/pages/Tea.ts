import { definePage, html, when } from 'thane';
import { navigateBack } from 'thane/router';
import { fetchTea } from '../services/Api.js';
import { addToBasket } from '../stores/Basket.js';
import { formatPrice } from '../services/FormatPrice.js';

export const TeaPage = definePage(
  '/teas/:id',
  ({ params }, signal) => fetchTea(params.id, signal),
  ({ data }) => html`
    <h1>${data.name}</h1>
    <p>${data.origin}, ${formatPrice(data.price)} for a packet of 100 g</p>
    <p>${data.about}</p>
    ${when(
      data.stock > 0,
      html`<p><button @click=${addToBasket(data.id, 1)}>Add to basket</button></p>`,
      html`<p><em>Sold out</em></p>`,
    )}
    <button class="quiet" @click=${navigateBack}>Back</button>
  `,
);
