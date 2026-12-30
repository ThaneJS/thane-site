import { action, defineComponent, html, signal, when } from 'thane';
import { saveName } from '../services/Api.js';

export const BoatName = defineComponent(() => {
  const draft = signal('Nordlys');
  const registered = signal('Solveig');

  const save = action(async (name: string) => {
    await saveName(name);
    registered(name);
  });

  return html`
    <form @submit.prevent=${save(draft())}>
      <p>
        <label for="boat">New name</label>
        <input id="boat" bind:value=${draft} />
      </p>
      <button disabled=${save.pending()}>${save.pending() ? 'Saving' : 'Save'}</button>
    </form>
    <p>In the register: ${registered()}</p>
    ${when(save.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `;
});
