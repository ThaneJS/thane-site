import { defineComponent, html, repeat } from 'thane';
import { Basket } from './basket.component.js';
import { flags, setFlag, type Flag } from './flags.store.js';

const names: { flag: Flag; label: string }[] = [
  { flag: 'giftWrap', label: 'Gift wrapping' },
  { flag: 'newTotals', label: 'The new totals' },
];

export const Shop = defineComponent(
  () => html`
    <fieldset>
      <legend>Flags</legend>
      ${repeat(
        names,
        (one) => html`
          <label>
            <input
              type="checkbox"
              checked=${flags()[one.flag]}
              @change=${(event) => setFlag(one.flag, (event.target as HTMLInputElement).checked)}
            />
            ${one.label}
          </label>
        `,
        { key: 'flag' },
      )}
    </fieldset>
    ${Basket()}
  `,
);
