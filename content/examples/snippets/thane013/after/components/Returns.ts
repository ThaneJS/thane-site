import { defineComponent, html, repeat } from 'thane';

const returns = [{ id: 'R-041', reason: 'arrived broken' }];

const ReturnRow = defineComponent<{ id: string; reason: string }>(
  ({ props }) => html`<span>${props.id}: ${props.reason}</span>`,
);

export const ReturnList = defineComponent(
  () => html`
    <h2>Sent back</h2>
    <ul>
      ${repeat(returns, (entry) => html`<li>${ReturnRow({ id: entry.id, reason: entry.reason })}</li>`, { key: 'id' })}
    </ul>
  `,
);
