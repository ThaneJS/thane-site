import { defineComponent, html } from 'thane';
import { formatPrice } from '../services/FormatPrice.js';

const PACKET = 850;

export const GiftWrap = defineComponent(
  () => html`
    <p><input id="wrap" type="checkbox" /> <label for="wrap">Wrap it as a present, for £2.50</label></p>
    <p>
      <label for="ribbon">Ribbon</label>
      <select id="ribbon">
        <option value="red">Red</option>
        <option value="green">Green</option>
        <option value="gold">Gold</option>
      </select>
    </p>
    <p>One packet of Assam: ${formatPrice(PACKET)}</p>
  `,
);
