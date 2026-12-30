import { css, defineComponent, html, signal } from 'thane';

export const JarLabel = defineComponent(() => {
  const hue = signal('28');

  return {
    template: html`
      <label>Colour <input type="range" min="0" max="360" bind:value=${hue} /></label>
      <article style="--hue: ${hue()}">
        <h3>Apricot</h3>
        <p>Made in July</p>
      </article>
    `,
    styles: css`
      article {
        width: 190px;
        padding: 14px 18px;
        border: 2px solid hsl(var(--hue) 70% 45%);
        border-radius: 8px;
        background: hsl(var(--hue) 80% 90%);
        color: hsl(var(--hue) 60% 20%);
      }
    `,
  };
});
