import { defineComponent, effect, html, ref, type Signal } from 'thane';
import { isBroken, type Query } from './code-search.js';
import styles from './search-panel.component.css';

interface SearchPanelProps {
  query: Signal<Query>;
  /** How many places have it, and which of them is selected, from 1 */
  count: number;
  now: number;
  /** Goes up each time the search is asked for */
  asked: number;
  next: (by: -1 | 1) => void;
  selectAll: () => void;
  replace: () => void;
  replaceAll: () => void;
  close: () => void;
}

/** Finds and replaces in the open file */
export const SearchPanel = defineComponent<SearchPanelProps>(({ props }) => {
  const field = ref<HTMLInputElement>();
  const change = (part: Partial<Query>) => props.query({ ...props.query(), ...part });
  const pressed = (event: KeyboardEvent, enter: () => void) => {
    if (event.key === 'Enter') enter();
    else if (event.key === 'Escape') props.close();
    else return;
    event.preventDefault();
  };
  const said = (): string => {
    if (isBroken(props.query())) return 'Not a pattern';
    if (!props.query().text) return '';
    return props.count === 0 ? 'Not found' : props.now > 0 ? `${props.now} of ${props.count}` : `${props.count} found`;
  };

  return {
    template: html`
      <div role="search" aria-label="Find in this file">
        <input
          type="text"
          aria-label="Find"
          placeholder="Find"
          autocomplete="off"
          spellcheck="false"
          ${field}
          value=${props.query().text}
          @input=${(event) => change({ text: event.currentTarget.value })}
          @keydown=${(event) => pressed(event, () => props.next(event.shiftKey ? -1 : 1))}
        />
        <button @click=${props.next(1)}>next</button>
        <button @click=${props.next(-1)}>previous</button>
        <button @click=${props.selectAll}>all</button>
        <label
          ><input
            type="checkbox"
            checked=${props.query().matchCase}
            @change=${change({ matchCase: !props.query().matchCase })}
          />
          match case</label
        >
        <label
          ><input
            type="checkbox"
            checked=${props.query().isPattern}
            @change=${change({ isPattern: !props.query().isPattern })}
          />
          regexp</label
        >
        <label
          ><input
            type="checkbox"
            checked=${props.query().wholeWord}
            @change=${change({ wholeWord: !props.query().wholeWord })}
          />
          by word</label
        >
        <span class="said" role="status">${said()}</span>
        <button class="close" aria-label="Close the search" @click=${props.close}><i class="icon i-close"></i></button>
      </div>
      <div>
        <input
          type="text"
          aria-label="Replace"
          placeholder="Replace"
          autocomplete="off"
          spellcheck="false"
          value=${props.query().replace}
          @input=${(event) => change({ replace: event.currentTarget.value })}
          @keydown=${(event) => pressed(event, props.replace)}
        />
        <button @click=${props.replace}>replace</button>
        <button @click=${props.replaceAll}>replace all</button>
      </div>
    `,
    styles,
    onMount: () => {
      effect(() => {
        void props.asked;
        field.el.focus();
        field.el.select();
      });
    },
  };
});
