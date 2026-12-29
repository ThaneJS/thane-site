import { computed, css, defineComponent, html, untrack } from 'thane';
import { CodeEditor, type CodeHelp } from '../../editor/components/CodeEditor.js';
import { askCompiler } from '../services/Compiler.js';
import type { Workbench } from '../stores/Workbench.js';

const help: CodeHelp = {
  complete: (file, text, position) => askCompiler('complete', { file, text, position }),
  describe: (file, text, position) => askCompiler('describe', { file, text, position }),
  define: (file, text, position) => askCompiler('definition', { file, text, position }),
};

/** The open file of a project in the editor, with what the compiler says of it */
export const BenchEditor = defineComponent<{ bench: Workbench; wrap: boolean }>(({ props }) => {
  const bench = untrack(() => props.bench);
  const problems = computed(() => bench.diagnostics().filter(({ file }) => file === bench.active()));
  return {
    template: html`
      ${CodeEditor({
        file: bench.active(),
        text: bench.files()[bench.active()] ?? '',
        change: (text) => bench.write(bench.active(), text),
        problems: problems(),
        wrap: props.wrap,
        target: bench.target(),
        help,
        go: bench.go,
      })}
    `,
    styles: css`
      :host {
        display: grid;
        min-width: 0;
        min-height: 0;
      }
    `,
  };
});
