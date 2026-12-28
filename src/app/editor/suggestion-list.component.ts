import { defineComponent, effect, html, repeat, type Signal } from 'thane';
import type { Box } from './code-geometry.js';
import { putBeside } from './float.js';
import styles from './suggestion-list.component.css';
import type { Suggestion } from './suggestions.js';

interface SuggestionListProps {
  id: string;
  items: Suggestion[];
  active: Signal<number>;
  /** Where the word is that they are for */
  place: () => Box;
  accept: (index: number) => void;
}

/** The words that fit at the cursor. The keys for it come from the editor, which keeps the focus */
export const SuggestionList = defineComponent<SuggestionListProps>(({ props, root }) => ({
  template: html`
    <ul id=${props.id} role="listbox" aria-label="Suggestions" @mousedown=${(event) => event.preventDefault()}>
      ${repeat(
        props.items,
        (item, index) => html`
          <li
            id="${props.id}-${index}"
            role="option"
            aria-selected=${index === props.active() ? 'true' : 'false'}
            @click=${props.accept(index)}
          >
            <i class=${item.kind} aria-hidden="true"></i
            ><span>${repeat(item.letters, (part) => html`<span class:hit=${part.hit}>${part.text}</span>`)}</span>
          </li>
        `,
      )}
    </ul>
  `,
  styles,
  onMount: () => {
    effect(() => {
      void props.items;
      putBeside(root, props.place(), 'below');
    });
    effect(() => {
      root.querySelectorAll('li')[props.active()]?.scrollIntoView({ block: 'nearest' });
    });
  },
}));
