import { defineComponent, effect, html, onCleanup, signal } from 'thane';
import { onPrice } from '../services/Exchange.js';

export const CoffeePrice = defineComponent(() => {
  const price = signal(184);
  effect(() => {
    const stop = onPrice((next) => price(next));
    onCleanup(stop);
  });

  return html`<p>Arabica, a pound: <b>${price()} cents</b></p>`;
});
