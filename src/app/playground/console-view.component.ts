import { defineComponent, effect, html, ref, repeat } from 'thane';
import styles from './console-view.component.css';
import type { Workbench } from './workbench.js';

/** What the app logs, and the errors nothing in it caught */
export const ConsoleView = defineComponent<{ bench: Workbench }>(({ props, root }) => {
  const end = ref<HTMLElement>();
  return {
    template: html`
      <div role="log" aria-label="Console">
        ${repeat(props.bench.lines(), (line) => html`<p class="log ${line.level}">${line.text}</p>`, {
          key: 'id',
          empty: html`<p class="log none">Nothing has been logged yet.</p>`,
        })}
      </div>
      <div ${end}></div>
    `,
    styles,
    onMount: () => {
      effect(() => {
        if (props.bench.lines().length > 0 && root.isConnected) end.el.scrollIntoView({ block: 'nearest' });
      });
    },
  };
});
