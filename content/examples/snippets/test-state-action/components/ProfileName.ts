import { defineComponent, html, signal, when } from 'thane';
import { save, savedName } from '../stores/Profile.js';

export const ProfileName = defineComponent(() => {
  const name = signal('');

  return {
    template: html`
      <form @submit.prevent=${save(name())}>
        <label>Your name <input name="name" autocomplete="off" bind:value=${name} /></label>
        <button disabled=${save.pending()}>Save</button>
      </form>
      ${when(save.error(), html`<p role="alert">It was not saved: a name is needed.</p>`)}
      <p>Saved: ${savedName() || 'nothing yet'}</p>
    `,
  };
});
