import { defineComponent, html, signal, when } from 'thane';

export const GiftWrap = defineComponent(() => {
  const wrapped = signal(true);
  const words = signal('Happy birthday, Nora');

  return html`
    <p>
      <label><input type="checkbox" bind:checked=${wrapped} /> Wrap it as a present</label>
    </p>
    ${when(
      wrapped(),
      html`
        <label for="words">Words on the card</label>
        <input id="words" bind:value=${words} />
      `,
      html`<p>It comes in a plain box.</p>`,
    )}
  `;
});
