import { action, defineComponent, html, signal, when } from 'thane';
import { sendVote } from '../services/Api.js';

export const Vote = defineComponent(() => {
  const votes = signal(0);
  const vote = action(async () => {
    await sendVote();
    votes(votes() + 1);
  });

  return html`
    <button @click=${vote()}>Vote for the window seat</button>
    <p>${votes()} votes counted</p>
    ${when(vote.error(), html`<p role="alert">Your vote was not counted.</p>`)}
  `;
});
