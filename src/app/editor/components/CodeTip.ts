import { defineComponent, effect, html, repeat, when } from 'thane';
import type { Box } from '../services/CodeGeometry.js';
import styles from './CodeTip.css';
import { putBeside } from '../services/Float.js';

/** What a line of the code has wrong, and how to put it right */
export interface Problem {
  /** `THANE417`, which has a page of its own, or a type error's `TS2322` */
  code: string;
  severity: 'error' | 'warning';
  /** Both count from 1 */
  line: number | null;
  column: number | null;
  message: string;
  fix: string | null;
}
export interface Tip {
  box: Box;
  problems: Problem[];
  /** What the thing at the pointer is */
  type: string;
}
interface CodeTipProps {
  tip: Tip;
  /** The pointer is on it, or has left */
  held: (isOn: boolean) => void;
}

/** What is to be said of a place in the code */
export const CodeTip = defineComponent<CodeTipProps>(({ props, root }) => ({
  template: html`
    <div role="tooltip" @pointerenter=${props.held(true)} @pointerleave=${props.held(false)}>
      ${repeat(
        props.tip.problems,
        (problem) => html`
          <div class="problem" class:warning=${problem.severity === 'warning'}>
            <p>${problem.message}</p>
            ${when(problem.fix, (fix) => html`<p class="fix">Fix: ${fix}</p>`)}
            ${when(
              problem.code.startsWith('THANE'),
              html`<a href="/errors/${problem.code.toLowerCase()}" target="_blank">${problem.code}</a>`,
              html`<span class="fix">${problem.code}</span>`,
            )}
          </div>
        `,
      )}
      ${when(props.tip.type, (type) => html`<pre>${type}</pre>`)}
    </div>
  `,
  styles,
  onMount: () => {
    effect(() => putBeside(root, props.tip.box, 'above'));
  },
}));
