import { defineComponent, html, signal } from 'thane';

export const Dimmer = defineComponent(() => {
  const level = signal('60');

  return html`
    <label for="level">Reading lamp, ${level()}%</label>
    <input id="level" type="range" bind:value=${level} />
  `;
});
