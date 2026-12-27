import { computed, defineComponent, html, signal, when } from 'thane';

const trains = [
  { at: '09:12', to: 'Hull', platform: 2 },
  { at: '11:40', to: 'Hull', platform: 5 },
];

export const NextTrain = defineComponent(() => {
  const time = signal('09:00');
  const next = computed(() => trains.find((train) => train.at >= time()));

  return html`
    <label>From <input type="time" bind:value=${time} /></label>
    ${when(
      next(),
      (train) => html`<p>The ${train.at} to ${train.to}, platform ${train.platform}.</p>`,
      html`<p>No more trains today.</p>`,
    )}
  `;
});
