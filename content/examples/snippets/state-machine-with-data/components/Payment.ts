import { action, defineComponent, html, signal, when } from 'thane';
import { charge } from '../services/Api.js';

type Payment = { at: 'form' } | { at: 'paying' } | { at: 'failed'; reason: string } | { at: 'paid'; receipt: string };

export const PaymentBox = defineComponent(() => {
  const payment = signal<Payment>({ at: 'form' });
  const as = <At extends Payment['at']>(at: At) => {
    const now = payment();
    return now.at === at ? (now as Extract<Payment, { at: At }>) : undefined;
  };

  const pay = action(async () => {
    if (as('paying') || as('paid')) return;
    payment({ at: 'paying' });
    try {
      payment({ at: 'paid', receipt: await charge(1840) });
    } catch (error) {
      payment({ at: 'failed', reason: (error as Error).message });
    }
  });

  return html`
    ${when(
      as('paid'),
      (paid) => html`<p role="status">Paid. Your receipt is ${paid.receipt}.</p>`,
      html`
        <p>One tin of sencha, €18.40</p>
        <button disabled=${payment().at === 'paying'} @click=${pay()}>
          ${payment().at === 'paying' ? 'Paying…' : 'Pay'}
        </button>
        ${when(as('failed'), (failed) => html`<p role="alert">${failed.reason}. Try another card.</p>`)}
      `,
    )}
  `;
});
