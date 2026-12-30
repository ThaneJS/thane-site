import { action, css, defineComponent, html, onCleanup, signal, when } from 'thane';
import { streamAdvice } from '../services/Api.js';

export const Advice = defineComponent(() => {
  const answer = signal('');
  let run = 0;

  const ask = action(async () => {
    const mine = ++run;
    answer('');
    for await (const piece of streamAdvice()) {
      if (mine !== run) return;
      answer(answer() + piece);
    }
  });
  const stop = () => run++;
  onCleanup(stop);

  return {
    template: html`
      <div>
        <button @click=${ask()}>How do I brew sencha?</button>
        <button class="quiet" disabled=${!ask.pending()} @click=${stop}>Stop</button>
      </div>
      <p aria-live="polite" aria-busy=${ask.pending()}>${answer()}</p>
      ${when(ask.error(), html`<p role="alert">The answer broke off. Ask again.</p>`)}
    `,
    styles: css`
      div {
        display: flex;
        gap: 8px;
        margin-bottom: 12px;
      }
    `,
  };
});
