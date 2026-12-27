import { css, defineComponent, html, signal } from 'thane';

export const GiftCard = defineComponent(() => {
  const message = signal('Happy birthday!');

  return {
    template: html`
      <label>On the card <input bind:value=${message} /></label>
      <p class:long=${message().length > 30}>${message().length} of 30 letters</p>
      <button disabled=${message().length > 30} @click=${message('')}>Clear the card</button>
    `,
    styles: css`
      .long {
        color: var(--bad);
      }
    `,
  };
});
