import { defineComponent, html, repeat, signal } from 'thane';

type Train = { id: string; time: string; to: string };

export const DepartureBoard = defineComponent(() => {
  const trains = signal<Train[]>([
    { id: 'RE 7', time: '14:02', to: 'Kiel' },
    { id: 'IC 512', time: '14:20', to: 'Hamburg' },
    { id: 'RB 33', time: '14:41', to: 'Husum' },
  ]);

  return html`
    <ul>
      ${repeat(trains(), (train, index) => html`<li>${index + 1}. ${train.time} ${train.id} to ${train.to}</li>`, {
        key: 'id',
        empty: html`<li>No more trains today</li>`,
      })}
    </ul>
    <button @click=${trains(trains().slice(1))} disabled=${trains().length === 0}>The next train leaves</button>
  `;
});
