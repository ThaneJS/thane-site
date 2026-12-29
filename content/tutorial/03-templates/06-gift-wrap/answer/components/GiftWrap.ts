import { computed, defineComponent, html, signal } from 'thane';
import { formatPrice } from '../services/FormatPrice.js';

const PACKET = 850;
const WRAPPING = 250;

export const GiftWrap = defineComponent(() => {
  const wrapped = signal(false);
  const ribbon = signal('red');
  const price = computed(() => PACKET + (wrapped() ? WRAPPING : 0));
  return html`
    <p>
      <input id="wrap" type="checkbox" bind:checked=${wrapped} />
      <label for="wrap">Wrap it as a present, for ${formatPrice(WRAPPING)}</label>
    </p>
    <p>
      <label for="ribbon">Ribbon</label>
      <select id="ribbon" bind:value=${ribbon} disabled=${!wrapped()}>
        <option value="red">Red</option>
        <option value="green">Green</option>
        <option value="gold">Gold</option>
      </select>
    </p>
    <p>One packet of Assam${wrapped() ? ` in a ${ribbon()} ribbon` : ''}: ${formatPrice(price())}</p>
  `;
});
