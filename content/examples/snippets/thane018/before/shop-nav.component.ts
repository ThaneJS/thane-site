import { defineComponent, html, signal, type ReadonlySignal } from 'thane';

export const NavButton = defineComponent<{ label: string; count?: ReadonlySignal<number> }>(
  ({ props }) => html`<button class="quiet">${props.label} ${props.count?.()}</button>`,
);

export const ShopNav = defineComponent(() => {
  const basket = signal(2);

  return html`
    <p>${NavButton({ label: 'Teas' })} ${NavButton({ label: 'Basket', count: basket })}</p>
    <button @click=${basket(basket() + 1)}>Add Assam</button>
  `;
});
