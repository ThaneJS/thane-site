import { defineComponent, html, signal } from 'thane';

export const Subscribe = defineComponent(() => {
  const subscribed = signal(false);

  return html`
    <button class="quiet" @click=${() => subscribed(!subscribed())}>
      ${subscribed() ? 'Stop the letters' : 'Get the letter'}
    </button>
  `;
});
