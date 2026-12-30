import { defineComponent, html, signal } from 'thane';
import { loadScore } from '../services/Api.js';

export const Score = defineComponent(() => {
  const score = signal('');

  return {
    template: html`<p>Semi-final: ${score()}</p>`,
    onMount: () => {
      loadScore('semi-final').then((loaded) => score(loaded));
    },
  };
});
