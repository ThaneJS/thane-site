import { defineComponent, html, signal, when } from 'thane';

const steps = ['packed', 'on its way', 'at the door', 'delivered'] as const;

export const Parcel = defineComponent(() => {
  const step = signal(0);
  const status = () => steps[step()];

  return html`
    ${when(
      status() === 'packed',
      html`<p>Packed, and waiting for the van.</p>`,
      when(
        status() === 'delivered',
        html`<p>Delivered. <button class="quiet" @click=${step(0)}>Send another</button></p>`,
        html`<p>The parcel is ${status()}.</p>`,
      ),
    )}
    <button @click=${step(step() + 1)} disabled=${status() === 'delivered'}>Next step</button>
  `;
});
