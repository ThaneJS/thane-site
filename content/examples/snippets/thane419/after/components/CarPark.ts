import { computed, defineComponent, html, signal } from 'thane';

export const CarPark = defineComponent(() => {
  const parked = signal(37);
  const free = computed(() => 40 - parked());

  return html`
    <p><b>${free()}</b> of 40 spaces are free</p>
    <button @click=${parked(Math.min(parked() + 1, 40))}>Drive in</button> <button @click=${parked(0)}>Empty it</button>
  `;
});
