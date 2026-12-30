import { computed, defineComponent, html, when } from 'thane';
import { loadLoans } from '../services/Api.js';

export const Loans = defineComponent(() => {
  const loans = computed(async () => {
    try {
      return await loadLoans();
    } catch {
      return [];
    }
  });

  return html`
    ${when(loans, (books) => html`<p>You have ${books.length} books on loan.</p>`, {
      loading: html`<p>Looking up your loans…</p>`,
    })}
  `;
});
