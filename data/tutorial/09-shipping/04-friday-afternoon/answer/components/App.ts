import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { fetchParcels } from '../services/Api.js';

export const App = defineComponent(() => {
  const packed = signal(0);
  const parcels = computed(async (signal) => fetchParcels(signal));
  const sorted = computed(() => (parcels() ?? []).toSorted((a, b) => a.customer.localeCompare(b.customer)));
  return html`
    <h1>Parcels for today</h1>
    ${when(
      parcels,
      html`
        <ul>
          ${repeat(sorted(), (parcel) => html`<li>${parcel.customer}, ${parcel.packets} packets</li>`, { key: 'id' })}
        </ul>
      `,
      {
        loading: html`<p>Fetching the parcels…</p>`,
        failed: html`<p role="alert">${parcels.error()?.message}</p>`,
      },
    )}
    <p>Packed: ${packed()}</p>
    <button @click=${packed(packed() + 1)}>Packed one</button>
  `;
});
