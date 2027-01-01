import { defineComponent, html, signal, when } from 'thane';

const Badge = defineComponent<{ label: string }>(({ props }) => html`<b>${props.label}</b>`);

export const ParcelState = defineComponent(() => {
  const sent = signal(false);

  return html`
    <p>Parcel 204 ${when(sent(), Badge({ label: 'On its way' }), html`<span>is being packed</span>`)}</p>
    <button @click=${sent(!sent())}>${sent() ? 'Call it back' : 'Send it'}</button>
  `;
});
