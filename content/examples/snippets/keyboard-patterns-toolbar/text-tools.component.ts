import { css, defineComponent, html, ref, repeat, signal } from 'thane';

const tools = ['Bold', 'Italic', 'Underline', 'Strike'];

export const TextTools = defineComponent(() => {
  const on = signal<string[]>(['Bold']);
  const stop = signal(0); // the button that the Tab key goes to
  const bar = ref<HTMLDivElement>();

  const flip = (tool: string) => on(on().includes(tool) ? on().filter((one) => one !== tool) : [...on(), tool]);
  const go = (to: number) => {
    stop((to + tools.length) % tools.length);
    bar.el.querySelectorAll('button')[stop()]?.focus();
  };

  return {
    template: html`
      <div
        ${bar}
        role="toolbar"
        aria-label="Text"
        @keydown.right.prevent=${go(stop() + 1)}
        @keydown.left.prevent=${go(stop() - 1)}
      >
        ${repeat(
          tools,
          (tool, index) => html`
            <button
              class="quiet"
              aria-pressed=${on().includes(tool)}
              tabindex=${stop() === index ? 0 : -1}
              @focus=${stop(index)}
              @click=${flip(tool)}
            >
              ${tool}
            </button>
          `,
          { key: (tool) => tool },
        )}
      </div>
      <p>On: ${on().join(', ') || 'nothing'}</p>
    `,
    styles: css`
      [role='toolbar'] {
        display: flex;
        gap: 6px;
        margin-bottom: 12px;
      }
      [aria-pressed='true'] {
        border-color: var(--accent-text);
        color: var(--accent-text);
      }
    `,
  };
});
