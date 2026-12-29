import { computed, defineComponent, html, repeat, when } from 'thane';
import { pieces } from '../../editor/services/Highlight.js';
import styles from './CompiledCode.css';
import type { Workbench } from '../stores/Workbench.js';

const kilobytes = (bytes: number): string => `${(bytes / 1000).toFixed(2)} KB`;

/** What the build makes of the open file, before it shortens it: the code that a visitor's browser runs */
export const CompiledCode = defineComponent<{ bench: Workbench }>(({ props }) => {
  const shipped = () => props.bench.shipped();
  const coloured = computed(() =>
    pieces(shipped()?.code[props.bench.active()] ?? '', 'ts').map(([text, kind], id) => ({ id, text, kind })),
  );

  return {
    template: html`
      ${when(props.bench.shipped.loading(), html`<p class="about">Building it for visitors.</p>`)}
      ${when(
        props.bench.shipped.error(),
        (error) => html`<p class="about">This could not be built: ${error.message}</p>`,
      )}
      ${when(
        shipped(),
        (all) => html`
          <p class="about">
            What the build makes of the open file, before it shortens it. All your code together ships
            ${kilobytes(all.gzip)} compressed, and the parts of Thane's runtime that it uses.
          </p>
        `,
      )}
      ${when(
        coloured().length > 0,
        html`
          <pre
            tabindex="0"
            aria-label="What ${props.bench.active()} becomes"
          ><code>${repeat(coloured(), (piece) => html`<span class=${piece.kind}>${piece.text}</span>`, { key: 'id' })}</code></pre>
        `,
      )}
      ${when(
        shipped() && coloured().length === 0,
        html`<p class="about">${props.bench.active()} is no module of the app.</p>`,
      )}
    `,
    styles,
  };
});
