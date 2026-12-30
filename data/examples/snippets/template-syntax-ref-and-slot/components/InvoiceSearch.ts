import { defineComponent, html, ref, signal, type Fragment } from 'thane';

const Panel = defineComponent<{ heading: string; body: Fragment }>(
  ({ props }) => html`
    <section>
      <h3>${props.heading}</h3>
      ${props.body}
    </section>
  `,
);

export const InvoiceSearch = defineComponent(() => {
  const number = signal('INV-2041');
  const field = ref<HTMLInputElement>();
  const clear = () => {
    number('');
    field.el.focus();
  };

  return html`
    ${Panel({
      heading: 'Find an invoice',
      body: html`
        <label for="number">Number</label>
        <input id="number" ${field} bind:value=${number} />
        <button class="quiet" @click=${clear}>Clear</button>
        <p>Looking for ${number() || 'any invoice'}.</p>
      `,
    })}
  `;
});
