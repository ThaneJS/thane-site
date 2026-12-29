import { batch, defineComponent, html, signal } from 'thane';
import { moveToNextTide } from '../services/Api.js';

export const TideTable = defineComponent(() => {
  const time = signal('04:15');
  const metres = signal(2.1);

  const book = () =>
    batch(async () => {
      const tide = await moveToNextTide();
      time(tide.time);
      metres(tide.metres);
    });

  return html`
    <p>We sail at ${time()}, with ${metres()} m of water</p>
    <button @click=${book}>Take the next tide</button>
  `;
});
