import { defineComponent, html, repeat } from 'thane';
import { BirdSearch } from './BirdSearch.js';
import { found } from '../stores/Birds.js';

export const Birds = defineComponent(
  () => html`
    ${BirdSearch()}
    <ul>
      ${repeat(found(), (bird) => html`<li>${bird}</li>`, { key: (bird) => bird })}
    </ul>
  `,
);
