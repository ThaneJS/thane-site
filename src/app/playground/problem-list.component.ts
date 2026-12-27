import { computed, defineComponent, html, repeat, when } from 'thane';
import type { CompileDiagnostic } from '../../playground/compiler/contract.js';
import styles from './problem-list.component.css';
import type { Workbench } from './workbench.js';

interface ProblemListProps {
  bench: Workbench;
}
interface Problem extends CompileDiagnostic {
  id: string;
  own: boolean;
}

/** What the build says: Thane's own errors and TypeScript's, in one list */
export const ProblemList = defineComponent<ProblemListProps>(({ props }) => {
  const problems = computed(() =>
    props.bench.diagnostics().map((one, index): Problem => ({
      ...one,
      id: `${one.code}-${one.file}-${one.line}-${index}`,
      own: one.code.startsWith('THANE'),
    })),
  );
  const show = ({ file, line, column }: Problem) => {
    if (file) props.bench.target({ file, line: line ?? 1, column: column ?? 1 });
  };

  return {
    template: html`
      ${when(
        props.bench.buildError(),
        (error) =>
          html`<p class="none" role="alert"
            >The compiler stopped: ${error.message}. Reload the page to start it again: your code is kept.</p
          >`,
      )}
      <ul aria-label="Problems">
        ${repeat(
          problems(),
          (one) => html`
            <li class=${one.severity}>
              <button class="message" @click=${show(one)}>
                <span class="mark" aria-hidden="true">${one.severity === 'error' ? '×' : '!'}</span>
                <span class="text">${one.message}</span>
                <span class="place">${one.file ? `${one.file}:${one.line ?? 1}` : ''}</span>
              </button>
              ${when(one.fix, (fix) => html`<p class="fix"><b>Fix:</b> ${fix}</p>`)}
              ${when(
                one.own,
                html`<a href="/errors/${one.code.toLowerCase()}" target="_blank">${one.code}</a>`,
                html`<span class="code">${one.code}</span>`,
              )}
            </li>
          `,
          { key: 'id' },
        )}
      </ul>
      ${when(
        props.bench.result() && problems().length === 0,
        html`<p class="none">No problems. It builds, so it updates.</p>`,
      )}
    `,
    styles,
  };
});
