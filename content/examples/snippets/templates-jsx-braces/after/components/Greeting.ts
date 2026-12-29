import { defineComponent, html, signal } from 'thane';

export const Greeting = defineComponent(() => {
  const name = signal('Sofia');

  return html`
    <label>Name <input bind:value=${name} /></label>
    <p>Good morning, ${name()}.</p>
  `;
});
