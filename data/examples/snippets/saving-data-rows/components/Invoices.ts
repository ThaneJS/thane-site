import { action, defineComponent, html, repeat, signal, when } from 'thane';
import { invoices, sendInvoice, type Invoice } from '../services/Api.js';

const InvoiceLine = defineComponent<{ invoice: Invoice }>(({ props }) => {
  const sent = signal(false);
  const send = action(async () => {
    await sendInvoice(props.invoice.id);
    sent(true);
  });

  return html`
    ${props.invoice.id}, ${props.invoice.customer}
    <button disabled=${send.pending() || sent()} @click=${send()}>${sent() ? 'Sent' : 'Send'}</button>
    ${when(send.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `;
});

export const Invoices = defineComponent(
  () => html`
    <ul>
      ${repeat(invoices, (invoice) => html`<li>${InvoiceLine({ invoice })}</li>`, { key: 'id' })}
    </ul>
  `,
);
