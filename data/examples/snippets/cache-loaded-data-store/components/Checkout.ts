import { defineComponent, html, repeat, signal, when, type Signal } from 'thane';
import { countries } from '../stores/Countries.js';

const CountryField = defineComponent<{ code: Signal<string> }>(
  ({ props }) => html`
    <label for="country">Send it to</label>
    <select id="country" bind:value=${props.code}>
      ${repeat(countries() ?? [], (one) => html`<option value=${one.code}>${one.name}</option>`, { key: 'code' })}
    </select>
  `,
);

const DeliveryTime = defineComponent<{ code: string }>(({ props }) => {
  const country = () => countries()?.find((one) => one.code === props.code);
  return html`<p>Delivery takes ${country()?.days ?? '…'} days.</p>`;
});

export const Checkout = defineComponent(() => {
  const code = signal('PT');

  return html`
    ${CountryField({ code })} ${DeliveryTime({ code: code() })}
    ${when(countries.error(), html`<p role="alert">The countries did not load.</p>`)}
  `;
});
