import { css, defineComponent, effect, html, ref, signal } from 'thane';
import { sanitise } from '../services/Sanitise.js';

export const RichText = defineComponent<{ markup: string }>(({ props }) => {
  const box = ref<HTMLDivElement>();

  return {
    template: html`<div ${box}></div>`,
    styles: css`
      blockquote {
        margin: 0;
        padding-left: 12px;
        border-left: 3px solid var(--accent-text);
      }
    `,
    onMount: () => {
      effect(() => box.el.replaceChildren(sanitise(props.markup)));
    },
  };
});

const letter = `<h3 onclick="alert(1)">From the garden</h3>
<p>The <strong>second flush</strong> is in. <a href="https://example.com/teas">See the teas</a>,
or <a href="javascript:alert(1)">this link</a>.</p>
<blockquote>Light, and a little <em>smoky</em>.</blockquote>
<img src="x" onerror="alert(1)"><script>alert(1)</script>`;

export const Letter = defineComponent(() => {
  const markup = signal(letter);

  return {
    template: html`
      <label for="markup">Markup</label>
      <textarea id="markup" rows="6" spellcheck="false" bind:value=${markup}></textarea>
      ${RichText({ markup: markup() })}
    `,
    styles: css`
      textarea {
        display: block;
        width: 100%;
        margin-bottom: 16px;
        font:
          0.85rem/1.5 'Geist Mono',
          monospace;
      }
    `,
  };
});
