import { defineComponent, html, repeat } from 'thane';
import { BirdSearch } from './bird-search.component.js';
import { found } from './birds.store.js';

export const Birds = defineComponent(
  () => html`
    ${BirdSearch()}
    <ul>
      ${repeat(found(), (bird) => html`<li>${bird}</li>`, { key: (bird) => bird })}
    </ul>
  `,
);
