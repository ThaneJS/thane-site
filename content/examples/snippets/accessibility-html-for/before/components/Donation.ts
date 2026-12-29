import { defineComponent, html, signal } from 'thane';

export const Donation = defineComponent(() => {
  const amount = signal('20');
  const field = 'donation';

  return html`
    <label htmlFor=${field}>Your donation in euros</label>
    <input id=${field} inputmode="decimal" bind:value=${amount} />
    <p>Thank you for ${amount()} euros.</p>
  `;
});
