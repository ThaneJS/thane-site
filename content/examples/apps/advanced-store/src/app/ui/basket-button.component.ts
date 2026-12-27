import { defineComponent, html, ref, when } from 'thane';
import type { Product } from '../models/product.model.js';
import { change, quantityOf } from '../services/basket.store.js';
import { Stepper } from './stepper.component.js';

/** "Add to basket", and how many there are once it is in it */
export const BasketButton = defineComponent<{ product: Product }>(({ props }) => {
  const box = ref<HTMLDivElement>();

  // covers: Accessibility: the keyboard keeps its place when one button takes that of another [ref]
  const set = (quantity: number): void => {
    const held = box.el.contains(document.activeElement);
    void change(props.product, quantity);
    // The page shows the new number by now, and the button that was pressed can be gone. The focus goes to the one that
    // took its place, or a visitor who uses the keyboard starts again at the top of the page
    if (held && !box.el.contains(document.activeElement)) {
      [...box.el.querySelectorAll<HTMLElement>('button:enabled')].at(-1)?.focus();
    }
  };

  return html`
    <div ${box}>
      ${when(
        quantityOf(props.product.id) > 0,
        Stepper({
          name: props.product.name,
          value: quantityOf(props.product.id),
          max: props.product.stock,
          onChange: (quantity) => set(quantity),
        }),
        html`
          <button
            aria-label="Add to basket: ${props.product.name}"
            disabled=${props.product.stock === 0}
            @click=${set(1)}
          >
            ${props.product.stock === 0 ? 'Sold out' : 'Add to basket'}
          </button>
        `,
      )}
    </div>
  `;
});
