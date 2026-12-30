import { defineComponent, effect, html, signal, untrack } from 'thane';

export const CoffeePrice = defineComponent(() => {
  const price = signal(212);
  const seen = signal<number[]>([]);

  effect(() => {
    const now = price();
    seen([...untrack(() => seen()), now]);
  });

  return html`
    <p>Coffee: ${price()} cents <button @click=${price(price() + 3)}>Next price</button></p>
    <p>So far: ${seen().join(', ')}</p>
  `;
});
