import { defineComponent, html } from 'thane';
import { Delay, windy } from './Pieces.js';

export const FerryTimes = defineComponent(
  () => html`
    <p>10:10 to Kollund, ${Delay}</p>
    <p>11:10 to Glücksburg, ${Delay}</p>
    <label><input type="checkbox" bind:checked=${windy} /> Strong wind</label>
  `,
);
