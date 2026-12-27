import { defineComponent, html } from 'thane';

export const HomePage = defineComponent(() => html`<h1>Tea shop</h1><p>Anyone may read this page.</p>`);
export const OrdersPage = defineComponent(() => html`<h1>Your orders</h1><p>2 × Assam, on its way.</p>`);
export const AddressesPage = defineComponent(() => html`<h1>Your addresses</h1><p>12 Harbour Street</p>`);
