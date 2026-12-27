import { css, defineComponent, html, repeat } from 'thane';
import { shortcuts } from '../services/preferences.store.js';
import { Modal } from './modal.component.js';

const KEYS = [
  { key: '/', does: 'Search the pieces' },
  { key: 's', does: 'Go to the shop' },
  { key: 'b', does: 'Go to the basket' },
  { key: '?', does: 'Show this list' },
];

export const ShortcutsHelp = defineComponent<{ onClose: () => void }>(({ props }) => ({
  template: html`
    ${Modal({
      title: 'Keyboard shortcuts',
      body: html`
        <ul>
          ${repeat(KEYS, (one) => html`<li><kbd>${one.key}</kbd> ${one.does}</li>`, { key: 'key' })}
        </ul>
        <label><input type="checkbox" bind:checked=${shortcuts} /> Use these shortcuts</label>
      `,
      actions: html`<button @click=${props.onClose()}>Done</button>`,
      onClose: () => props.onClose(),
    })}
  `,
  styles: css`
    ul {
      display: grid;
      gap: 10px;
    }
    kbd {
      display: inline-block;
      min-width: 32px;
      margin-right: 8px;
      padding: 2px 8px;
      border: 1px solid var(--edge);
      border-radius: 6px;
      text-align: center;
    }
    label {
      display: flex;
      gap: 10px;
      align-items: center;
    }
  `,
}));
