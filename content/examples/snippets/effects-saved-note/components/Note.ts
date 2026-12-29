import { defineComponent, effect, html, signal } from 'thane';

const KEY = 'thane-docs-note';

export const Note = defineComponent(() => {
  const note = signal(localStorage.getItem(KEY) ?? '');

  effect(() => localStorage.setItem(KEY, note()));

  return html`
    <label for="note">Note to yourself</label>
    <textarea id="note" rows="3" bind:value=${note}></textarea>
    <p>${note().length} characters kept in this browser.</p>
  `;
});
