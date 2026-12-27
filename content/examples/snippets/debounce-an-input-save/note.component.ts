import { action, defineComponent, effect, html, onCleanup, signal, when } from 'thane';

/** Stands in for a request that saves the note */
const saveNote = (text: string) =>
  new Promise<void>((resolve) => {
    console.log(`Saved "${text}"`);
    setTimeout(resolve, 300);
  });

export const Note = defineComponent(() => {
  const note = signal('Water at 80 degrees');
  const saved = signal('Water at 80 degrees');
  const save = action(async (text: string) => {
    if (text === saved()) return;
    await saveNote(text);
    saved(text);
  });

  effect(() => {
    const text = note();
    const timer = setTimeout(() => save(text), 800);
    onCleanup(() => clearTimeout(timer));
  });

  return html`
    <label for="note">Note for the next pot</label>
    <input id="note" bind:value=${note} @change=${save(note())} />
    <p role="status">${save.pending() ? 'Saving…' : note() === saved() ? 'Saved' : 'Not saved yet'}</p>
    ${when(save.error(), (error) => html`<p role="alert">Not saved: ${error.message}</p>`)}
  `;
});
