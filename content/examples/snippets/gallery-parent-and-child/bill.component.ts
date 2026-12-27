import { computed, defineComponent, html, signal } from 'thane';
import { TipButtons } from './tip-buttons.component.js';

const BILL = 48;

export const Bill = defineComponent(() => {
  const tip = signal(10);
  const total = computed(() => BILL * (1 + tip() / 100));

  return html`
    <p>The bill is £${BILL.toFixed(2)}.</p>
    ${TipButtons({ chosen: tip(), onChoose: (percent) => tip(percent) })}
    <p>With ${tip()}% on top it is <b>£${total().toFixed(2)}</b>.</p>
  `;
});
