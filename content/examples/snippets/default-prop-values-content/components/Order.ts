import { defineComponent, html, when, type Fragment } from 'thane';

const Receipt = defineComponent<{ total: string; footer?: Fragment }>(
  ({ props }) => html`
    <p>Total: ${props.total}</p>
    ${when(props.footer, html`${props.footer}`, html`<small>Prices include tax.</small>`)}
  `,
);

export const Orders = defineComponent(
  () => html`
    <h2>Order 1042</h2>
    ${Receipt({ total: '€18.40' })}
    <h2>Order 1043</h2>
    ${Receipt({ total: '€31.00', footer: html`<small>Paid with a <b>gift card</b>.</small>` })}
  `,
);
