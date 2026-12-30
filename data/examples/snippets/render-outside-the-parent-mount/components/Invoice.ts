import { defineComponent, effect, html, mount, onCleanup, signal, unmount, untrack, type Signal } from 'thane';
import { actionsPlace } from '../stores/TopBar.js';

const InvoiceActions = defineComponent<{ paid: Signal<boolean> }>(
  ({ props }) => html`
    <button @click=${props.paid(!props.paid())}>${props.paid() ? 'Mark as open' : 'Mark as paid'}</button>
  `,
);

export const Invoice = defineComponent(() => {
  const paid = signal(false);
  effect(() => {
    const target = actionsPlace();
    if (!target) return;
    // Without untrack() the effect would follow what the buttons read, and mount them again at each change
    const buttons = untrack(() => mount(InvoiceActions, { target, props: { paid } }));
    onCleanup(() => unmount(buttons));
  });

  return html`
    <h2>Invoice 1042</h2>
    <p>Twelve tins of Assam. ${paid() ? 'Paid, thank you.' : 'Open since Monday.'}</p>
  `;
});
