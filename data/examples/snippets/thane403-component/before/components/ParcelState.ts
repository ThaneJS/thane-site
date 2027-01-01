import { defineComponent, html, signal } from 'thane';

const Badge = defineComponent<{ label: string }>(({ props }) => html`<b>${props.label}</b>`);

export const ParcelState = defineComponent(() => {
  const sent = signal(false);
  const badge = Badge({ label: 'On its way' });

  return html`
    <p>Parcel 204 ${sent() ? badge : 'is being packed'}</p>
    <button @click=${sent(!sent())}>${sent() ? 'Call it back' : 'Send it'}</button>
  `;
});
