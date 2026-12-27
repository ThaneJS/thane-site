import { computed, defineComponent, effect, html, onCleanup, ref, signal, untrack, when } from 'thane';
import type { Editor } from '../../playground/editor/editor.js';
import { building } from '../services/content.service.js';
import { askCompiler } from './compiler.service.js';
import styles from './code-editor.component.css';
import type { Workbench } from './workbench.js';

interface CodeEditorProps {
  bench: Workbench;
  wrap: boolean;
}

/** The open file in the editor. Until the editor has loaded, and in the page's own HTML, the code can be read */
export const CodeEditor = defineComponent<CodeEditorProps>(({ props }) => {
  const place = ref<HTMLElement>();
  const bench = untrack(() => props.bench);
  const editor = signal<Editor | null>(null);

  const code = computed(async () => (building ? null : import('../../playground/editor/editor.js')));
  const start = ({ createEditor }: typeof import('../../playground/editor/editor.js')): Editor =>
    createEditor(place.el, {
      changed: (file, text) => bench.write(file, text),
      complete: (file, text, position, trigger) => askCompiler('complete', { file, text, position, trigger }),
      describe: (file, text, position) => askCompiler('describe', { file, text, position }),
      define: (file, text, position) => askCompiler('definition', { file, text, position }),
      go: (where) => bench.target(where),
      label: (file) => `Code of ${file}`,
    });

  return {
    template: html`
      <div class="editor" class:ready=${editor() !== null} ${place}></div>
      ${when(
        editor() === null,
        html`<pre
          class="waiting"
          tabindex="0"
          aria-label="Code of ${bench.active()}"
        ><code>${bench.files()[bench.active()]}</code></pre>`,
      )}
      ${when(code.error(), (error) => html`<p class="failed" role="alert">The editor could not be loaded: ${error.message}</p>`)}
    `,
    styles,
    onMount: () => {
      effect(() => {
        const loaded = code();
        if (!loaded) return;
        const made = untrack(() => start(loaded));
        editor(made);
        onCleanup(() => made.destroy());
      });
      effect(() => {
        const file = bench.active();
        editor()?.open(file, untrack(bench.files)[file] ?? '');
      });
      effect(() => {
        if (bench.replaced() === 0) return;
        const now = untrack(editor);
        for (const [file, text] of Object.entries(untrack(bench.files))) now?.replace(file, text);
      });
      effect(() => editor()?.mark(bench.diagnostics()));
      effect(() => editor()?.wrap(props.wrap));
      effect(() => {
        const target = bench.target();
        const now = editor();
        if (!target || !now) return;
        untrack(() => {
          bench.open(target.file);
          const text = bench.files()[target.file] ?? '';
          if ('line' in target) return now.select(target.line, target.column);
          const before = text.slice(0, target.position).split('\n');
          now.select(before.length, before.at(-1)!.length + 1);
        });
      });
    },
  };
});
