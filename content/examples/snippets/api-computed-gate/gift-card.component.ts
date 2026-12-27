import { computed, defineComponent, effect, html, signal } from 'thane';

export const GiftCard = defineComponent(() => {
  const text = signal('Happy birthday');
  const tooLong = computed(() => text().length > 20);

  effect(() => console.log(tooLong() ? 'Too long for the card' : 'Fits on the card'));

  return html`
    <label for="message">Message</label>
    <input id="message" bind:value=${text} aria-invalid=${tooLong()} />
    <p>${text().length} of 20 characters</p>
  `;
});
