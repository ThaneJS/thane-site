import { defineComponent, html, signal } from 'thane';
import '../elements/TeaRating.js';

export const RatingPage = defineComponent(() => {
  const heard = signal('Nothing rated yet');

  return html`
    <tea-rating stars="3" label="Assam" @rated=${(event) => heard(`The page heard: ${event.detail.stars} stars`)}>
    </tea-rating>
    <p role="status">${heard()}</p>
  `;
});
