import { computed, defineComponent, html, signal } from 'thane';

export const Portions = defineComponent<{ flour: number; loaves: number }>(({ props }) => {
  const loaves = signal(props.loaves);
  const flour = computed(() => loaves() * props.flour);

  return html`
    <p>
      <button @click=${() => loaves(Math.max(1, loaves() - 1))}>Fewer</button>
      <button @click=${() => loaves(loaves() + 1)}>More</button>
      ${loaves()} loaves: ${flour()} g of flour
    </p>
  `;
});
