import { css, definePage, html, when } from 'thane';
import { add, quantityOf } from '../services/basket.store.js';
import { formatPrice, products } from '../services/products.js';
import { ProductArt } from '../ui/product-art.component.js';

export const ProductPage = definePage('/products/:id', ({ route }) => {
  const product = products.find((one) => one.id === route.params.id);

  return {
    template: html`
      ${when(
        product,
        (piece) => html`
          <article>
            ${ProductArt({ product: piece })}
            <div>
              <h1>${piece.name}</h1>
              <p>${formatPrice(piece.price)}, ${piece.size}</p>
              <p>${piece.description}</p>
              <button @click=${add(piece.id)}>Add to basket</button>
              ${when(
                quantityOf(piece.id) > 0,
                html`<p>${quantityOf(piece.id)} in <a href="/basket">your basket</a></p>`,
              )}
            </div>
          </article>
        `,
        html`<p>We have no such piece. <a href="/">See all of them</a></p>`,
      )}
    `,
    styles: css`
      article {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
        gap: 40px;
        align-items: center;
      }
      article p {
        margin: 12px 0;
      }
    `,
  };
});
