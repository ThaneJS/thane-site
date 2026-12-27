import { computed, defineComponent, html, linked, signal } from 'thane';

export const OrderNote = defineComponent(() => {
  const order = signal({ id: 4711, status: 'packed', note: 'Ring twice' });
  const savedNote = computed(() => order().note);
  const note = linked(() => savedNote());

  return html`
    <p>Order ${order().id} is ${order().status}</p>
    <p>
      <label for="note">Note for the driver</label>
      <input id="note" bind:value=${note} />
    </p>
    <button @click=${order({ ...order(), status: 'on its way' })}>The status changes</button>
  `;
});
