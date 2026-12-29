import { defineComponent, html, linked, signal } from 'thane';

export const EditCustomer = defineComponent(() => {
  const customer = signal({ id: 1, name: 'Ada Byron' });
  const name = linked(() => customer().name);

  return html`
    <p>
      Edit customer <button class="quiet" @click=${customer({ id: 1, name: 'Ada Byron' })}>1</button> or
      <button class="quiet" @click=${customer({ id: 2, name: 'Grace Hopper' })}>2</button>
    </p>
    <label for="customer">Name</label>
    <input id="customer" bind:value=${name} />
    <p>On file: ${customer().name}. On the form: ${name()}.</p>
  `;
});
