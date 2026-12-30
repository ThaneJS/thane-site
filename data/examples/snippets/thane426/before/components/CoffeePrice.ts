import { computed, defineComponent, html } from 'thane';
import { prices } from '../services/Exchange.js';

export const CoffeePrice = defineComponent(() => {
  const price = computed(async (signal) => {
    let latest = 184;
    for await (const next of prices(signal)) latest = next;
    return latest;
  });

  return html`<p>Arabica, a pound: <b>${price.error()?.message ?? price()} cents</b></p>`;
});
