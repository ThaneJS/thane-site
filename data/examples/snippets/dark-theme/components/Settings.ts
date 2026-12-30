import { css, defineComponent, html, repeat } from 'thane';
import { theme, themes } from '../stores/Theme.js';

export const Settings = defineComponent(() => ({
  template: html`
    <h1>Harbour Teas</h1>
    <p>Loose leaf tea, packed on the day it is sent.</p>
    <fieldset>
      <legend>Theme</legend>
      ${repeat(
        themes,
        (one) => html`
          <label><input type="radio" name="theme" checked=${theme() === one} @change=${theme(one)} /> ${one}</label>
        `,
        { key: (one) => one },
      )}
    </fieldset>
  `,
  styles: css`
    h1 {
      color: var(--leaf);
    }
    label {
      text-transform: capitalize;
    }
  `,
}));
