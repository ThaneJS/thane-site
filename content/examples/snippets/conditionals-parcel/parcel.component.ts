import { defineComponent, html, signal, when } from 'thane';

type Status = 'packed' | 'on its way' | 'delivered';

export const Parcel = defineComponent(() => {
  const status = signal<Status>('packed');

  return html`
    <h2>Parcel 4471</h2>
    ${when(
      status() === 'packed',
      html`<p>We are waiting for the van. <button @click=${status('on its way')}>Load it</button></p>`,
      when(
        status() === 'on its way',
        html`<p>Arrives before six. <button @click=${status('delivered')}>Deliver it</button></p>`,
        html`<p>Left with Mr Achebe at number 9.</p>`,
      ),
    )}
    <button class="quiet" @click=${status('packed')}>Start again</button>
  `;
});
