import { defineComponent, html, signal } from 'thane';

const stars = (count: number) => html`<b role="img" aria-label="${count} of 5 stars">${'★'.repeat(count)}</b>`;

export const Review = defineComponent(() => {
  const rating = signal(4);

  return html`
    <p>Sencha, first flush ${stars(rating())}</p>
    <button @click=${rating((rating() % 5) + 1)}>Change my rating</button>
  `;
});
