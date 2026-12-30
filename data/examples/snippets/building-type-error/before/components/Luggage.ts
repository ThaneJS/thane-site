import { defineComponent, html, signal } from 'thane';

const LIMIT = 23;

export const Luggage = defineComponent(() => {
  const kilos = signal(18);
  const left = (weight: string) => LIMIT - Number(weight);

  return html`
    <button @click=${kilos(kilos() + 1)}>Pack a book</button>
    <p>${kilos()} kg packed, ${left(kilos())} kg left</p>
  `;
});
