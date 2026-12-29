import { defineComponent, html, signal } from 'thane';

export const CoinToss = defineComponent(() => {
  const side = signal('Heads');

  return html`
    <p><b>${side()}</b></p>
    <button @click=${side(Math.random() < 0.5 ? 'Heads' : 'Tails')}>Toss the coin</button>
  `;
});

export default CoinToss;
