import { computed, defineComponent, html } from 'thane';
import { loadCourier, loadParcel } from '../services/Api.js';

export const ParcelCourier = defineComponent(() => {
  const parcel = computed(async () => loadParcel('7731'));
  const courier = computed(async () => loadCourier((await parcel.load()).courierId));

  return html`
    <p>Parcel ${parcel()?.number ?? '…'}</p>
    <p>Brought by ${courier() ?? '…'}</p>
    <p role="alert">${(parcel.error() ?? courier.error())?.message}</p>
  `;
});
