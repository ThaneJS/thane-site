import { defineComponent, html, ref } from 'thane';
import styles from './search-panel.component.css';

interface LinePanelProps {
  go: (line: number, column: number) => void;
  close: () => void;
}

/** Goes to a line, or to a column of it: `12:5` */
export const LinePanel = defineComponent<LinePanelProps>(({ props }) => {
  const field = ref<HTMLInputElement>();
  const go = () => {
    const [line, column] = field.el.value.split(':').map(Number);
    props.close();
    if (line) props.go(line, column || 1);
  };
  return {
    template: html`
      <div>
        <label for="editor-line">Go to line</label>
        <input
          id="editor-line"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          ${field}
          @keydown.enter.prevent=${go}
          @keydown.escape=${props.close}
        />
        <button @click=${go}>go</button>
      </div>
    `,
    styles,
    onMount: () => field.el.focus(),
  };
});
