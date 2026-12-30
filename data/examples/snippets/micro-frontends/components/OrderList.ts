import { css, defineComponent, html, onCleanup, signal } from 'thane';

export const OrderList = defineComponent<{ customer: string }>(({ props }) => {
  const orders = signal(2);
  const oneMore = () => orders(orders() + 1);
  // The menu is another build. It says what happened, and knows nothing of this list.
  document.addEventListener('shop:ordered', oneMore);
  onCleanup(() => document.removeEventListener('shop:ordered', oneMore));

  return {
    template: html`<p>${props.customer} has ${orders()} open orders</p>`,
    styles: css`
      p {
        font-weight: 600;
      }
    `,
  };
});
