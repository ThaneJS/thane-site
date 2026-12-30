import { defineComponent, html, signal } from 'thane';

export const DriverNote = defineComponent(() => {
  const note = signal('The bell is broken, please knock.');

  return html`
    <label for="note">Note for the driver</label>
    <textarea id="note" rows="3" @input=${(e) => note(e.currentTarget.value)}>${note()}</textarea>
    <p>${note().length} of 120 characters</p>
  `;
});
