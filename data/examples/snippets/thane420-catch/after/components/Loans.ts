import { computed, defineComponent, html, when } from 'thane';
import { loadLoans } from '../services/Api.js';

export const Loans = defineComponent(() => {
  const loans = computed(async () => loadLoans());

  return html`
    ${when(loans, (books) => html`<p>You have ${books.length} books on loan.</p>`, {
      loading: html`<p>Looking up your loans…</p>`,
      failed: html`<p role="alert">${loans.error()?.message}. Your loans are not shown.</p>`,
    })}
  `;
});
