import { computed, defineComponent, html, when } from 'thane';
import { loadTide } from './api.js';
import { retry } from './retry.js';

export const Tide = defineComponent(() => {
  const tide = computed(async (signal) => retry(() => loadTide(signal), signal));

  return html`
    ${when(tide, (metres) => html`<p>The water stands at ${metres} m.</p>`, {
      loading: html`<p role="status">Asking the harbour…</p>`,
    })}
    ${when(tide.error(), html`<p role="alert">The harbour does not answer.</p>`)}
    <button @click=${tide.reload()}>${tide.loading() ? 'Loading…' : 'Ask again'}</button>
  `;
});
