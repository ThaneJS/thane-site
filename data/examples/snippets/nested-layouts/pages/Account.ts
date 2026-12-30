import { defineComponent, html, repeat } from 'thane';
import { AccountLayout } from '../components/AccountLayout.js';

const orders = ['Assam, 2 tins', 'Sencha, 1 tin'];

export const ProfilePage = defineComponent(
  () => html`${AccountLayout({ heading: 'Profile', content: html`<p>Naledi Khumalo, a customer since 2024.</p>` })}`,
);

export const OrdersPage = defineComponent(
  () => html`
    ${AccountLayout({
      heading: 'Orders',
      content: html`<ul
        >${repeat(orders, (order) => html`<li>${order}</li>`)}</ul
      >`,
    })}
  `,
);

export const AddressesPage = defineComponent(
  () => html`${AccountLayout({ heading: 'Addresses', content: html`<p>12 Harbour Road, Kalk Bay</p>` })}`,
);
