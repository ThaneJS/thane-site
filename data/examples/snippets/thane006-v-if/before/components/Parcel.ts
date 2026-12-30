import { defineComponent, html, signal } from 'thane';

export const Parcel = defineComponent(() => {
  const open = signal(false);

  return html`
    <button aria-expanded=${open()} @click=${open(!open())}>Parcel 7731</button>
    <p v-if="open">Left with the neighbour at number 12, Tuesday 14:05.</p>
  `;
});
