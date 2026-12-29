import { css, defineComponent, html, repeat } from 'thane';
import { theme, type Theme } from '../stores/Preferences.js';
import { Dropdown } from './Dropdown.js';

const THEMES: { id: Theme; name: string }[] = [
  { id: 'system', name: 'As the device' },
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
];

export const ThemeMenu = defineComponent(() => ({
  template: html`
    ${Dropdown({
      label: 'Theme',
      end: true,
      panel: html`
        <fieldset>
          <legend class="unseen">Theme</legend>
          ${repeat(
            THEMES,
            (one) => html`
              <label>
                <input type="radio" name="theme" checked=${theme() === one.id} @change=${theme(one.id)} />
                ${one.name}
              </label>
            `,
            { key: 'id' },
          )}
        </fieldset>
      `,
    })}
  `,
  styles: css`
    fieldset {
      display: grid;
      gap: 10px;
    }
    label {
      display: flex;
      gap: 10px;
      align-items: center;
    }
  `,
}));
