import { computed, defineComponent, html, linked, repeat, signal } from 'thane';

const customers = [
  { name: 'Ines Duarte', addresses: ['12 Mill Lane', '4 Harbour Street'] },
  { name: 'Oskar Lind', addresses: ['31 Station Road', '7 Orchard Close', '2 Castle View'] },
];

export const Delivery = defineComponent(() => {
  const name = signal('Ines Duarte');
  const addresses = computed(() => customers.find((one) => one.name === name())?.addresses ?? []);
  const address = linked(() => addresses()[0] ?? '');

  return html`
    <label for="customer">Customer</label>
    <select id="customer" bind:value=${name}>
      ${repeat(customers, (one) => html`<option>${one.name}</option>`)}
    </select>
    <label for="address">Deliver to</label>
    <select id="address" bind:value=${address}>
      ${repeat(addresses(), (one) => html`<option>${one}</option>`)}
    </select>
    <p>${name()}, ${address()}</p>
  `;
});
