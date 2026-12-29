import { defineComponent, html, repeat } from 'thane';
import { amount, units, type Units } from '../stores/Units.js';

type Ingredient = { name: string; grams: number };

const Amount = defineComponent<Ingredient>(({ props }) => html`<b>${amount(props.name, props.grams)}</b>`);

const Ingredients = defineComponent<{ items: Ingredient[] }>(
  ({ props }) => html`
    <ul>
      ${repeat(props.items, (one) => html`<li>${Amount({ name: one.name, grams: one.grams })} ${one.name}</li>`)}
    </ul>
  `,
);

const UnitSwitch = defineComponent(
  () => html`
    <label for="units">Units</label>
    <select id="units" @change=${(event) => units(event.currentTarget.value as Units)}>
      <option value="metric" selected=${units() === 'metric'}>Grams</option>
      <option value="cups" selected=${units() === 'cups'}>Cups</option>
    </select>
  `,
);

const shortbread: Ingredient[] = [
  { name: 'flour', grams: 300 },
  { name: 'sugar', grams: 100 },
  { name: 'butter', grams: 200 },
];

export const Recipe = defineComponent(
  () => html`
    <p>${UnitSwitch()}</p>
    <h2>Shortbread</h2>
    ${Ingredients({ items: shortbread })}
  `,
);
