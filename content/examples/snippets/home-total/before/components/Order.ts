import { defineComponent, html, signal } from 'thane';

export const Order = defineComponent(() => {
  const cups = signal(1);
  const total = cups() * 3.5;

  return html`
    <button @click=${cups(cups() + 1)}>Add a cup</button>
    <p>Cups: ${cups()}. Total: ${total.toFixed(2)}</p>
  `;
});
