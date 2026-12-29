import { computed, defineComponent, html, signal, when } from 'thane';
import { loadTea } from '../services/Api.js';

export const TeaCard = defineComponent(() => {
  const id = signal(1);
  const tea = computed(async (signal) => loadTea(id(), signal));

  return html`
    <p><button @click=${id(id() + 1)}>Next tea</button> <button class="quiet" @click=${id(1)}>First</button></p>
    ${when(
      tea,
      (t) => html`
        <h3>${t.name}</h3>
        <p>From ${t.region}. Leave it for ${t.minutes} minutes.</p>
      `,
      {
        loading: html`<p>Loading the first tea</p>`,
        failed: html`<p role="alert">${tea.error()?.message}</p>`,
      },
    )}
  `;
});
