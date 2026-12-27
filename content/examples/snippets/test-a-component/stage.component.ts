import { defineComponent, html, signal } from 'thane';
import { QuantityField } from './quantity-field.component.js';

/** The parent of the tests: it passes the props, and shows what the component told it */
export const Stage = defineComponent(() => {
  const quantity = signal(2);

  return html`
    ${QuantityField({ label: 'Assam', quantity: quantity(), onChange: (next) => quantity(next) })}
    <p>The parent has <output>${quantity()}</output></p>
    <button class="quiet" @click=${quantity(5)}>Set 5 from the parent</button>
  `;
});
