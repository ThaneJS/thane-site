import { defineComponent, effect, html } from 'thane';
import { crates, sell, sellToBoth, summary } from '../stores/Stall.js';

export const MarketStall = defineComponent(() => {
  effect(() => console.log(summary()));

  return html`
    <p>${summary()}</p>
    <p>
      <button @click=${sell(1)} disabled=${crates() < 1}>Sell one</button> or
      <button @click=${sellToBoth(1, 2)} disabled=${crates() < 3}>sell to two at once</button>
    </p>
  `;
});
