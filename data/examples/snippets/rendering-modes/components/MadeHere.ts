import { defineComponent, html } from 'thane';

const madeAt = new Date().toLocaleTimeString('en-GB');

export const MadeHere = defineComponent(
  () => html`
    <p>Your browser made this paragraph at ${madeAt}, in a window ${window.innerWidth} pixels wide.</p>
    <p>Its languages are ${navigator.languages.join(', ')}.</p>
  `,
);
