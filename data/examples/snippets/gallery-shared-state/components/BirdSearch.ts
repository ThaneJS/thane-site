import { defineComponent, html } from 'thane';
import { found, query } from '../stores/Birds.js';

export const BirdSearch = defineComponent(
  () => html`
    <label>Find a wader <input type="search" bind:value=${query} /></label>
    <p role="status">${found().length} found</p>
  `,
);
