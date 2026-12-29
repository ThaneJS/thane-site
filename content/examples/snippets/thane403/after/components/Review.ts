import { defineComponent, html, signal } from 'thane';

const Stars = defineComponent<{ count: number }>(
  ({ props }) => html`<b role="img" aria-label="${props.count} of 5 stars">${'★'.repeat(props.count)}</b>`,
);

export const Review = defineComponent(() => {
  const rating = signal(4);

  return html`
    <p>Sencha, first flush ${Stars({ count: rating() })}</p>
    <button @click=${rating((rating() % 5) + 1)}>Change my rating</button>
  `;
});
