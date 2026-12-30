import { defineComponent, definePage, html } from 'thane';

export const ReportsPage = defineComponent(
  () => html`<h1>Reports</h1><p>Type “ju”, then open June: the field keeps its text.</p>`,
);

export const ReportPage = definePage(
  '/reports/:month',
  ({ route }) => html`<h1>${route.params.month}</h1><p>All tins counted, all invoices sent.</p>`,
);
