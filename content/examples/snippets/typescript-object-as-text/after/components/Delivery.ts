import { defineComponent, html, signal } from 'thane';

export const Delivery = defineComponent(() => {
  const due = signal(new Date(2027, 1, 14));

  return html`<p>Arrives on ${due().toLocaleDateString('en-GB')}</p>`;
});
