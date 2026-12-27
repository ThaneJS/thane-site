import { defineComponent, html, when } from 'thane';
import styles from './shipped-code.component.css';
import type { Workbench } from './workbench.js';

const kilobytes = (bytes: number): string => `${(bytes / 1000).toFixed(2)} KB`;

/** What the build makes of the open file for visitors, as `thane build --prod` does before it shortens it */
export const ShippedCode = defineComponent<{ bench: Workbench }>(({ props }) => {
  const shipped = () => props.bench.shipped();
  const code = () => shipped()?.code[props.bench.active()];

  return {
    template: html`
      ${when(props.bench.shipped.loading(), html`<p class="size">Building it for visitors.</p>`)}
      ${when(
        props.bench.shipped.error(),
        (error) => html`<p class="size">This could not be built: ${error.message}</p>`,
      )}
      ${when(
        shipped(),
        (all) => html`
          <p class="size">
            Your code ships ${kilobytes(all.gzip)} compressed, ${kilobytes(all.bytes)} before that. Thane's runtime
            comes on top: what the app uses of it.
          </p>
        `,
      )}
      ${when(
        code(),
        (text) => html`<pre tabindex="0" aria-label="What ${props.bench.active()} becomes"><code>${text}</code></pre>`,
      )}
      ${when(shipped() && !code(), html`<p class="size">${props.bench.active()} is no module of the app.</p>`)}
    `,
    styles,
  };
});
