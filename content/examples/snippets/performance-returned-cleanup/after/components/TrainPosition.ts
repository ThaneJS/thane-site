import { defineComponent, effect, html, onCleanup, signal } from 'thane';

export const TrainPosition = defineComponent(() => {
  const train = signal('IC 512');
  const kilometre = signal(0);

  effect(() => {
    const step = train() === 'IC 512' ? 2 : 1;
    const id = setInterval(() => kilometre(kilometre() + step), 1000);
    onCleanup(() => clearInterval(id));
  });

  return html`
    <p>${train()} is at kilometre ${kilometre()}</p>
    <button @click=${train(train() === 'IC 512' ? 'RE 7' : 'IC 512')}>Follow the other train</button>
  `;
});
