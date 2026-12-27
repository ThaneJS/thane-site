import { defineComponent, html } from 'thane';

export const PrintOrder = defineComponent(() => {
  let copies = 1;

  const addCopy = () => {
    copies += 1;
  };

  return html`
    <p>Programme for Saturday, ${copies} × A5</p>
    <button @click=${addCopy}>One more copy</button>
  `;
});
