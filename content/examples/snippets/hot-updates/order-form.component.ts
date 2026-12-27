import { computed, defineComponent, html, signal } from 'thane';

/** Of the file: kept as well */
const draft = signal('');

export const OrderForm = defineComponent(() => {
  const quantity = signal(1); // kept: a `const` signal at the top level of the setup
  const total = computed(() => quantity() * 4.5); // works itself out again from the kept value
  const started = Date.now(); // new: the setup runs again

  return html`
    <label>For whom <input bind:value=${draft} /></label>
    <button @click=${quantity(quantity() + 1)}>${quantity()} tins, £${total().toFixed(2)}</button>
    <p>Open since ${new Date(started).toLocaleTimeString()}</p>
  `;
});
