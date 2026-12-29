import { computed, defineComponent, html, onCleanup, repeat, signal, when } from 'thane';

const trains = [
  { id: 'exeter', to: 'Exeter', leavesIn: 6 },
  { id: 'truro', to: 'Truro', leavesIn: 14 },
  { id: 'penzance', to: 'Penzance', leavesIn: 25 },
];

export const DepartureBoard = defineComponent(() => {
  const minute = signal(0);
  const waiting = computed(() => trains.filter((train) => train.leavesIn > minute()));

  return {
    template: html`
      <p>Minute ${minute()}. <button class="quiet" @click=${minute(0)}>Start again</button></p>
      <ul>
        ${repeat(waiting(), (train) => html`<li>${train.to} in ${train.leavesIn - minute()} minutes</li>`, {
          key: 'id',
        })}
      </ul>
      ${when(waiting().length === 0, html`<p role="status">The last train has left.</p>`)}
    `,
    onMount: () => {
      const timer = setInterval(() => minute(minute() + 1), 1000);
      onCleanup(() => clearInterval(timer));
    },
  };
});
