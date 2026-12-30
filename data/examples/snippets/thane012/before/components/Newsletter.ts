import { defineComponent, html, signal } from 'thane';

export const Newsletter = defineComponent(() => {
  const _subs = signal(128);

  return html`
    <p>${_subs()} people get the tea letter each month.</p>
    <button @click=${_subs(_subs() + 1)}>Join them</button>
  `;
});
