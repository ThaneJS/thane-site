import { defineComponent, html, signal } from 'thane';

export const TinSize = defineComponent(() => {
  const size = signal('100 g');

  return html`
    <fieldset>
      <legend>Size of the tin</legend>
      <label><input type="radio" name="size" checked=${size() === '100 g'} @change=${size('100 g')} /> 100 g</label>
      <label><input type="radio" name="size" checked=${size() === '250 g'} @change=${size('250 g')} /> 250 g</label>
    </fieldset>
    <p>One tin of ${size()}</p>
  `;
});
