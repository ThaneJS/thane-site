import { defineComponent, html, repeat, signal } from 'thane';

export const Platforms = defineComponent(() => {
  const trains = signal([
    { id: 1, to: 'Bristol', leaves: '10:42' },
    { id: 2, to: 'Cardiff', leaves: '10:51' },
    { id: 3, to: 'Oxford', leaves: '11:04' },
  ]);

  return html`
    <ul>
      ${repeat(trains(), (train) => html`<li>${train.leaves} ${train.to}</li>`, { key: 'id' })}
    </ul>
    <button @click=${trains(trains().slice(1))} disabled=${trains().length === 0}>The first one leaves</button>
  `;
});
