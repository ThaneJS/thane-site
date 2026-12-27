import { defineComponent, html, signal } from 'thane';

export const TinSize = defineComponent(() => {
  const size = signal('100 g');

  return html`
    <fieldset>
      <legend>Size of the tin</legend>
      <label><input type="radio" name="size" bind:group=${size} value="100 g" /> 100 g</label>
      <label><input type="radio" name="size" bind:group=${size} value="250 g" /> 250 g</label>
    </fieldset>
    <p>One tin of ${size()}</p>
  `;
});
