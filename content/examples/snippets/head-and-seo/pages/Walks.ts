import { defineComponent, html } from 'thane';

export const WalksPage = defineComponent(
  () => html`
    <h1>Walks from the station</h1>
    <p>Fourteen of them, and no car.</p>
  `,
);

export const CoastPage = defineComponent(
  () => html`
    <h1>The coast path</h1>
    <p>Start two hours before low tide.</p>
  `,
);

export const NotFound = defineComponent(() => html`<p>There is no walk here.</p>`);
