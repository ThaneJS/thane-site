import { computed, defineComponent, html, repeat, signal, untrack, when } from 'thane';
import { loadLoans, type Mode } from '../services/Api.js';

export const Loans = defineComponent(() => {
  const member = signal(1);
  const mode = signal<Mode>('quick');
  const loans = computed(async (signal) => {
    member(); // another member is another question
    return loadLoans(untrack(mode), signal);
  });

  return html`
    <fieldset>
      <legend>The server</legend>
      <label><input type="radio" name="mode" checked=${mode() === 'quick'} @change=${mode('quick')} /> is quick</label>
      <label><input type="radio" name="mode" checked=${mode() === 'slow'} @change=${mode('slow')} /> is slow</label>
      <label><input type="radio" name="mode" checked=${mode() === 'empty'} @change=${mode('empty')} /> has none</label>
      <label><input type="radio" name="mode" checked=${mode() === 'fails'} @change=${mode('fails')} /> fails</label>
    </fieldset>
    <p>
      <button @click=${member(member() + 1)}>Another member</button> <button @click=${loans.reload()}>Reload</button>
    </p>
    ${when(
      loans,
      html`
        <ul style="opacity: ${loans.loading() ? 0.5 : 1}">
          ${repeat(loans() ?? [], (loan) => html`<li>${loan.title}, back by ${loan.due}</li>`, {
            key: 'id',
            empty: html`<li>Nothing on loan.</li>`,
          })}
        </ul>
        ${when(loans.error(), (error) => html`<p role="alert">Not refreshed. ${error.message}</p>`)}
      `,
      {
        loading: html`<p>Asking the library</p>`,
        failed: html`<p role="alert">${loans.error()?.message}</p>`,
      },
    )}
  `;
});
