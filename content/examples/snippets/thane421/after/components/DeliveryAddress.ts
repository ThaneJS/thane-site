import { action, defineComponent, html, signal, when } from 'thane';
import { saveAddress } from '../services/Api.js';

export const DeliveryAddress = defineComponent(() => {
  const draft = signal('7 Station Road, York');
  const address = signal('12 Mill Lane, York');
  const save = action(async () => {
    address(await saveAddress(draft()));
  });

  return html`
    <form @submit.prevent=${save()}>
      <label for="address">New address</label>
      <input id="address" bind:value=${draft} /> <button disabled=${save.pending()}>Save</button>
    </form>
    <p>We deliver to ${address()}</p>
    ${when(save.error(), (error) => html`<p role="alert">Not saved. ${error.message}.</p>`)}
  `;
});
