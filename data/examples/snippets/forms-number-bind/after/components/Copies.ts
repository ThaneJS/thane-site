import { computed, defineComponent, html, signal } from 'thane';

export const Copies = defineComponent(() => {
  const typed = signal('2');
  const copies = computed(() => Number(typed()));

  return html`
    <label for="copies">Copies</label>
    <input id="copies" type="number" min="1" bind:value=${typed} />
    <p>${copies() * 12} pages to print</p>
  `;
});
