import { defineComponent, html, signal, when } from 'thane';

const Open = defineComponent(() => html`<p>Come in, the kettle is on.</p>`);
const Closed = defineComponent(() => html`<p>Back at nine.</p>`);

export const Status = defineComponent(() => {
  const now = signal<'open' | 'closed'>('open');

  return html`
    ${when(now() === 'open', Open(), Closed())}
    <button @click=${now('closed')}>Close the shop</button>
  `;
});
