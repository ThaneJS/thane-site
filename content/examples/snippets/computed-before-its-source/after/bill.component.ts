import { computed, defineComponent, html, signal } from 'thane';

export const Bill = defineComponent(() => {
  const guests = signal(4);
  const net = computed(() => guests() * 18);
  const total = computed(() => net() * 1.1);

  return html`<button @click=${guests(guests() + 1)}>${guests()} guests: £${total().toFixed(2)}</button>`;
});
