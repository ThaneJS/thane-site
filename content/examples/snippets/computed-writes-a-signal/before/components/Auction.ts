import { computed, defineComponent, html, signal } from 'thane';

export const Auction = defineComponent(() => {
  const bids = signal([120, 135]);
  const highest = signal(0);
  const summary = computed(() => {
    highest(Math.max(...bids()));
    return `${bids().length} bids`;
  });

  return html`
    <p>${summary()}, the highest £${highest()}</p>
    <button @click=${bids([...bids(), highest() + 15])}>Bid £15 more</button>
  `;
});
