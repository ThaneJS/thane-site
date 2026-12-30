import { defineComponent, html, signal } from 'thane';

const Open = defineComponent(() => html`<p>Come in, the kettle is on.</p>`);
const Closed = defineComponent(() => html`<p>Back at nine.</p>`);
const views = { open: Open, closed: Closed };

export const Status = defineComponent(() => {
  const now = signal<keyof typeof views>('open');

  return html`
    ${views[now()]()}
    <button @click=${now('closed')}>Close the shop</button>
  `;
});
