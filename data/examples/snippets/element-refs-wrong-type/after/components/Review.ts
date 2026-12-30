import { defineComponent, html, ref } from 'thane';

export const Review = defineComponent(() => {
  const review = ref<HTMLTextAreaElement>();

  return html`
    <label for="review">Your review</label>
    <textarea id="review" ${review} rows="3">A quiet hotel near the station.</textarea>
    <p><button @click=${review.el.select()}>Select all</button></p>
  `;
});
