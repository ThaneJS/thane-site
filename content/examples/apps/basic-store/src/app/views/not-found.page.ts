import { defineComponent, html } from 'thane';

export const NotFoundPage = defineComponent(
  () => html`
    <h1>There is no page here</h1>
    <p>The address may have a slip in it. <a href="/">Go to the shop</a></p>
  `,
);
