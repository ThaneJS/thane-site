import { computed, defineComponent, html } from 'thane';
import { loadScore } from '../services/Api.js';

export const Score = defineComponent(() => {
  const score = computed(async (signal) => loadScore('semi-final', signal));

  return html`<p>Semi-final: ${score() ?? (score.error() ? 'not available' : 'loading')}</p>`;
});
