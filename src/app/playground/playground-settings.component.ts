import { defineComponent, html, repeat } from 'thane';
import { theme, type Theme } from '../services/preferences.store.js';
import styles from './playground-settings.component.css';
import { resetPanels, textSize, wrapLines } from './settings.store.js';

const THEMES: { id: Theme; label: string }[] = [
  { id: 'system', label: 'As the system' },
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
];

export const PlaygroundSettings = defineComponent(() => ({
  template: html`
    <h2>Settings</h2>
    <label class="check"><input type="checkbox" bind:checked=${wrapLines} /> Wrap long lines</label>
    <label
      >Size of the code
      <select bind:value=${textSize}>
        ${repeat(
          ['12', '13', '14', '15', '16', '18', '20'],
          (size) => html`<option value=${size}>${size} pixels</option>`,
          {
            key: (size) => size,
          },
        )}
      </select>
    </label>
    <label
      >Colours of the site
      <select value=${theme()} @change=${(event) => theme(event.currentTarget.value as Theme)}>
        ${repeat(THEMES, (one) => html`<option value=${one.id}>${one.label}</option>`, { key: 'id' })}
      </select>
    </label>
    <button class="button small" @click=${resetPanels}>Panels at their first sizes</button>
    <p>Your code is kept in this browser, and is sent to no server. F1 lists every action.</p>
  `,
  styles,
}));
