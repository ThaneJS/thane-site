import { defineComponent, html, signal } from 'thane';

export const Newsletter = defineComponent(() => {
  const readers = signal(128);

  return html`
    <p>${readers()} people get the tea letter each month.</p>
    <button @click=${readers(readers() + 1)}>Join them</button>
  `;
});
