import { defineComponent, html, signal } from 'thane';
import { online } from '../stores/Connection.js';

export const OrderForm = defineComponent(() => {
  const tins = signal(0);
  /** Stands in for the real thing: the browser sends these two events when the network goes and comes back */
  const pretend = (gone: boolean) => dispatchEvent(new Event(gone ? 'offline' : 'online'));

  return html`
    <label><input type="checkbox" @change=${(e) => pretend(e.currentTarget.checked)} /> Cut the connection</label>
    <p role="status">${online() ? 'You are connected.' : 'No connection. You can read on, and order later.'}</p>
    <button disabled=${!online()} @click=${tins(tins() + 1)}>Order a tin</button>
    <p>${tins()} ordered</p>
  `;
});
