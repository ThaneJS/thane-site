import { computed, defineComponent, html, signal } from 'thane';

export const Recipe = defineComponent(() => {
  const cups = signal(2);
  const grams = computed(() => cups() * 2.5);
  const water = computed(() => cups() * 200);

  return html`
    <button @click=${cups(cups() + 1)}>Tea for ${cups()}</button>
    <p>${grams()} g of leaves and ${water()} ml of water</p>
  `;
});
