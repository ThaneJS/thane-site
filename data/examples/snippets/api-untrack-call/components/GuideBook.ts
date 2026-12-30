import { defineComponent, effect, html, signal, untrack } from 'thane';
import { recordVisit, visitor } from '../stores/Visits.js';

export const GuideBook = defineComponent(() => {
  const page = signal('Harbour');

  effect(() => {
    const opened = page();
    untrack(() => recordVisit(opened));
  });

  return html`
    <label for="visitor">Visitor</label>
    <input id="visitor" bind:value=${visitor} />
    <p>
      ${page()}. Turn to <button @click=${page('Old town')}>Old town</button> or
      <button @click=${page('Harbour')}>Harbour</button>
    </p>
  `;
});
