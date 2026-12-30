import { computed, defineComponent, html, when } from 'thane';
import { loadBalance } from '../services/Api.js';

export const Balance = defineComponent(() => {
  const balance = computed(async (signal) => loadBalance(signal));

  return html`
    ${when(balance, (euros) => html`<p>€${euros.toFixed(2)}</p>`, {
      loading: html`<p>Loading your balance</p>`,
      failed: html`
        <p role="alert">${balance.error()?.message}</p>
        <button @click=${balance.reload()}>Try again</button>
      `,
    })}
  `;
});
