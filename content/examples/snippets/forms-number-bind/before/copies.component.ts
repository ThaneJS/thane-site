import { defineComponent, html, signal } from 'thane';

export const Copies = defineComponent(() => {
  const copies = signal(2);

  return html`
    <label for="copies">Copies</label>
    <input id="copies" type="number" min="1" bind:value=${copies} />
    <p>${copies() * 12} pages to print</p>
  `;
});
