import { computed, defineComponent, html, when } from 'thane';
import { loadNextTrain } from '../services/Api.js';

export const TrainBoard = defineComponent(() => {
  const next = computed(async () => loadNextTrain());

  return html`
    ${when(next, (train) => html`<p>${train}</p>`, {
      loading: html`<p>Loading…</p>`,
      failed: html`<p>There are no times to show.</p>`,
    })}
    <button @click=${next.reload()} disabled=${next.loading()}>Refresh</button>
    ${when(next.error(), (error) => html`<p role="alert">${error.message}. The time above may be old.</p>`)}
  `;
});
