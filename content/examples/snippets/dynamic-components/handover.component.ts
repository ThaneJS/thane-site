import { defineComponent, html, repeat, signal, when, type Signal } from 'thane';

const Delivery = defineComponent<{ address: Signal<string> }>(
  ({ props }) => html`
    <label for="address">Address</label>
    <input id="address" autocomplete="street-address" bind:value=${props.address} />
  `,
);

const Collection = defineComponent(() => html`<p>Ready at the shop from 16:00. Bring your order number.</p>`);

const Voucher = defineComponent(() => {
  const email = signal('');
  return html`
    <label for="friend">Your friend's email</label>
    <input id="friend" type="email" bind:value=${email} />
  `;
});

type Way = 'delivery' | 'collection' | 'voucher';
const ways: { id: Way; label: string }[] = [
  { id: 'delivery', label: 'Deliver it' },
  { id: 'collection', label: 'I collect it' },
  { id: 'voucher', label: 'Send a voucher' },
];

export const Handover = defineComponent(() => {
  const way = signal<Way>('delivery');
  const address = signal('');

  return html`
    <fieldset>
      <legend>How should we hand it over?</legend>
      ${repeat(
        ways,
        (one) => html`
          <label>
            <input type="radio" name="way" checked=${way() === one.id} @change=${way(one.id)} /> ${one.label}
          </label>
        `,
        { key: 'id' },
      )}
    </fieldset>
    ${when(way() === 'delivery', Delivery({ address }), when(way() === 'collection', Collection(), Voucher()))}
  `;
});
