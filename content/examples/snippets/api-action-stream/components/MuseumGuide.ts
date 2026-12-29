import { action, defineComponent, html, signal, when } from 'thane';
import { askTheGuide } from '../services/Api.js';

export const MuseumGuide = defineComponent(() => {
  const reply = signal('');

  const ask = action(async () => {
    reply('');
    for await (const words of askTheGuide()) reply(reply() + words);
  });

  return html`
    <button @click=${ask} disabled=${ask.pending()}>How old is the ship?</button>
    <p aria-live="polite" aria-busy=${ask.pending()}>${reply()}</p>
    ${when(ask.error(), html`<p role="alert">The guide did not answer.</p>`)}
  `;
});
