import { action, batch, defineComponent, html, signal, when } from 'thane';
import { moveToNextTide } from '../services/Api.js';

export const TideTable = defineComponent(() => {
  const time = signal('04:15');
  const metres = signal(2.1);

  const book = action(async () => {
    const tide = await moveToNextTide();
    batch(() => {
      time(tide.time);
      metres(tide.metres);
    });
  });

  return html`
    <p>We sail at ${time()}, with ${metres()} m of water</p>
    <button @click=${book} disabled=${book.pending()}>Take the next tide</button>
    ${when(book.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `;
});
