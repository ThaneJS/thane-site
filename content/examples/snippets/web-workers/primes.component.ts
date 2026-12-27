import { computed, defineComponent, html, signal, when } from 'thane';
import { countPrimes } from './primes.worker-call.js';

export const Primes = defineComponent(() => {
  const limit = signal(100_000);
  // One worker for a run: a newer limit ends the one before it
  const found = computed(async (signal) => countPrimes(limit(), signal));

  return html`
    <label>
      Up to ${limit().toLocaleString('en-GB')}
      <input
        type="range"
        min="100000"
        max="6000000"
        step="100000"
        value=${limit()}
        @input=${(event) => limit(event.currentTarget.valueAsNumber)}
      />
    </label>
    ${when(found, (count) => html`<p aria-busy=${found.loading()}>${count.toLocaleString('en-GB')} primes</p>`, {
      loading: html`<p>Counting</p>`,
      failed: html`<p role="alert">${found.error()?.message}</p>`,
    })}
    <p role="status">${found.loading() ? 'Counting. The slider still moves.' : 'Done'}</p>
  `;
});
