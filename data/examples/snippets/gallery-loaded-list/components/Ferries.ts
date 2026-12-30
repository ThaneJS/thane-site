import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { loadFerries } from '../services/Api.js';

export const Ferries = defineComponent(() => {
  const storm = signal(false);
  const ferries = computed(async (abort) => loadFerries(storm(), abort));

  return html`
    <label><input type="checkbox" bind:checked=${storm} /> A storm at sea</label>
    ${when(
      ferries,
      (found) => html`
        <ul>
          ${repeat(found, (ferry) => html`<li>${ferry.time} to ${ferry.port}</li>`, { key: 'time' })}
        </ul>
      `,
      {
        loading: html`<p role="status">Asking the harbour…</p>`,
        failed: html`
          <p role="alert">${ferries.error()?.message}.</p>
          <button class="quiet" @click=${ferries.reload()}>Try again</button>
        `,
      },
    )}
  `;
});
