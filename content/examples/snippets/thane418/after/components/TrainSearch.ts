import { computed, defineComponent, html, repeat, signal } from 'thane';

const trains = ['10:42 Bristol', '10:51 Cardiff', '11:04 Oxford', '11:12 Bristol'];

export const TrainSearch = defineComponent(() => {
  const query = signal('bri');
  const found = computed(() => trains.filter((train) => train.toLowerCase().includes(query().toLowerCase())));
  const count = computed(() => found().length);

  return html`
    <label for="to">To</label>
    <input id="to" bind:value=${query} />
    <p>${count()} of ${trains.length} trains</p>
    <ul>
      ${repeat(found(), (train) => html`<li>${train}</li>`, { key: (train) => train })}
    </ul>
  `;
});
