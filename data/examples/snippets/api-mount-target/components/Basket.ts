import { defineComponent, html, signal } from 'thane';

const basket = signal<string[]>([]);

export const BasketCount = defineComponent(() => html`Basket: <strong>${basket().length}</strong>`);

export const AddToBasket = defineComponent<{ product: string }>(
  ({ props }) => html`
    <button @click=${basket([...basket(), props.product])}>Add the ${props.product.toLowerCase()}</button>
  `,
);
