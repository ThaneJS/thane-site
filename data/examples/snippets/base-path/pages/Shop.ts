import { definePage, html, repeat } from 'thane';
import { href, setMeta } from 'thane/router';
import { basket, teas, total } from '../stores/Basket.js';

export const TeasPage = definePage(
  '/shop',
  () => html`
    <h1>Teas</h1>
    <ul>
      ${repeat(teas, (tea) => html`<li><a href=${href('/shop/teas/:id', { id: tea.id })}>${tea.name}</a></li>`, { key: 'id' })}
    </ul>
  `,
);

export const TeaPage = definePage(
  '/shop/teas/:id',
  async ({ params }) => teas.find((tea) => tea.id === params.id) ?? null,
  ({ data }) => {
    setMeta({ title: data.name });
    return html`
      <h1>${data.name}</h1>
      <button @click=${basket([...basket(), data])}>Add to the basket</button>
    `;
  },
);

export const BasketPage = definePage(
  '/shop/basket',
  () => html`
    <h1>Basket</h1>
    <p>${basket().length} in the basket, £${total()}</p>
  `,
);
