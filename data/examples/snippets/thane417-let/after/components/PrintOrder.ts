import { defineComponent, html, signal } from 'thane';

export const PrintOrder = defineComponent(() => {
  const copies = signal(1);

  const addCopy = () => {
    copies(copies() + 1);
  };

  return html`
    <p>Programme for Saturday, ${copies()} × A5</p>
    <button @click=${addCopy}>One more copy</button>
  `;
});
