import { defineComponent, effect, html, onCleanup, signal } from 'thane';
import { follow } from '../services/Feed.js';

export const TrainPosition = defineComponent(() => {
  const train = signal('RE 7');
  const kilometre = signal(0);

  effect(() => {
    kilometre(0);
    onCleanup(follow(train(), (now) => kilometre(now)));
  });

  return html`
    <label for="train">Train</label>
    <select id="train" bind:value=${train}>
      <option>RE 7</option>
      <option>IC 512</option>
    </select>
    <p>${train()} is at kilometre ${kilometre()}</p>
  `;
});
