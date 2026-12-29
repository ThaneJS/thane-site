import { defineComponent, html } from 'thane';

export const NotFound = defineComponent(
  () => html`
    <h1>There is no page here</h1>
    <p><a href="/">See our teas</a></p>
  `,
);
