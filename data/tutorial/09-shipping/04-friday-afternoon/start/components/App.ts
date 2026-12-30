import { computed, defineComponent, html, repeat, signal } from 'thane';
import { fetchParcels, type Parcel } from '../services/Api.js';

export const App = defineComponent(() => {
  let packed = 0;
  const parcels = signal<Parcel[]>([]);
  fetchParcels().then((found) => parcels(found));
  const sorted = computed(() => parcels().sort((a, b) => a.customer.localeCompare(b.customer)));
  const packOne = () => {
    packed += 1;
  };
  return html`
    <h1>Parcels for today</h1>
    <ul>
      ${repeat(
        sorted(),
        (parcel) => html`
          <li>${parcel.customer}</li>
          <li>${parcel.packets} packets</li>
        `,
        { key: 'id' },
      )}
    </ul>
    <p>Packed: ${packed}</p>
    <button @click=${packOne}>Packed one</button>
  `;
});
