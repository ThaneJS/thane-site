import { computed, defineComponent, html, signal } from 'thane';

export const TeaOrder = defineComponent(() => {
  const bags = signal(2);
  const total = computed(() => bags() * 4);

  return html`
    <p>${bags()} bags, £${total()}</p>
    <button @click=${bags(bags() + 1)}>One more</button>
  `;
});
