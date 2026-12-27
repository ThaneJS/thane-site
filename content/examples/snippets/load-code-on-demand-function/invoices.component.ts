import { action, defineComponent, html, repeat, signal, when } from 'thane';
import { FetchedScripts } from './fetched-scripts.component.js';

const invoices = [
  { number: 1042, customer: 'Naledi Khumalo', total: 480 },
  { number: 1043, customer: 'Harbour Teas, Kalk Bay', total: 1250 },
];

export const Invoices = defineComponent(() => {
  const file = signal('');
  const exportAll = action(async () => {
    const { toCsv } = await import('./to-csv.js');
    file(toCsv(invoices));
  });

  return html`
    <h1>Invoices</h1>
    <ul>
      ${repeat(invoices, (one) => html`<li>${one.number}, ${one.customer}: R ${one.total}</li>`, { key: 'number' })}
    </ul>
    <button disabled=${exportAll.pending()} @click=${exportAll()}>Export</button>
    ${when(exportAll.error(), html`<p role="alert">The export did not load. Reload the page to try again.</p>`)}
    ${when(file(), (text) => html`<pre>${text}</pre>`)} ${FetchedScripts()}
  `;
});
