import { action, defineComponent, html, signal, when } from 'thane';
import { saveNote } from '../services/Api.js';

export const DoctorNote = defineComponent(() => {
  const note = signal('Allergic to penicillin');
  const saved = signal('nothing yet');

  const save = action(async () => {
    const text = note();
    await saveNote(text);
    saved(text);
  });

  return html`
    <form @submit.prevent=${save()}>
      <label for="note">Note for the doctor</label>
      <input id="note" bind:value=${note} /> <button disabled=${save.pending()}>Save</button>
    </form>
    <p role="status">${save.pending() ? 'Saving' : `Saved: ${saved()}`}</p>
    ${when(save.error(), (error) => html`<p role="alert">Not saved. ${error.message}</p>`)}
  `;
});
