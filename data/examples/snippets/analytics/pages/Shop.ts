import { defineComponent, html } from 'thane';
import { track } from '../stores/Analytics.js';

export const TeasPage = defineComponent(
  () => html`
    <h1>Teas</h1>
    <button @click=${track('add to basket', 'assam')}>Add Assam</button>
  `,
);
export const AboutPage = defineComponent(() => html`<h1>About us</h1>`);
export const VisitPage = defineComponent(() => html`<h1>Visit the shop</h1>`);
