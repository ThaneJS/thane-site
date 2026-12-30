import { computed, css, defineComponent, html, repeat, signal } from 'thane';
import { invoices } from '../models/Invoices.js';

const ROW = 40; // the height of a row, which the stylesheet holds it to
const VIEW = 320;
const AROUND = 4; // rows above and below the view, for a scroll that is faster than the next frame
const COUNT = VIEW / ROW + 2 * AROUND;

export const WindowedInvoices = defineComponent(() => {
  const text = signal('');
  const top = signal(0);
  const found = computed(() => {
    const wanted = text().toLowerCase();
    return invoices.filter((one) => `${one.id} ${one.customer}`.toLowerCase().includes(wanted));
  });
  // The first row in the page. It changes once in forty pixels, and the list follows it and not the scroll
  const first = computed(() => Math.max(0, Math.min(Math.floor(top() / ROW) - AROUND, found().length - COUNT)));
  const rows = computed(() => found().slice(first(), first() + COUNT));

  return {
    template: html`
      <p class="find">
        <label for="find">Find</label>
        <input id="find" type="search" bind:value=${text} />
        <span role="status">${found().length} invoices</span>
      </p>
      <div
        class="view"
        tabindex="0"
        role="region"
        aria-label="Invoices"
        @scroll=${(e) => top(e.currentTarget.scrollTop)}
      >
        <ul style="height: ${found().length * ROW}px; padding-top: ${first() * ROW}px">
          ${repeat(
            rows(),
            (invoice, index) => html`
              <li aria-setsize=${found().length} aria-posinset=${first() + index + 1}>
                <span>${invoice.id}</span> <span>${invoice.customer}</span> <span>R ${invoice.total}</span>
              </li>
            `,
            { key: 'id' },
          )}
        </ul>
      </div>
      <p>Rows in the page: ${rows().length}, from ${first() + 1}</p>
    `,
    styles: css`
      .find {
        display: flex;
        align-items: baseline;
        gap: 10px;
      }
      .view {
        height: ${VIEW}px;
        overflow-y: auto;
        border: 1px solid var(--line);
        border-radius: 8px;
      }
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }
      li {
        display: grid;
        grid-template-columns: 5rem 1fr 5rem;
        align-items: center;
        height: ${ROW}px;
        padding: 0 12px;
        border-bottom: 1px solid var(--line);
      }
    `,
  };
});
