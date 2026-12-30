import { defineComponent, html, ref, repeat, untrack, type Fragment } from 'thane';
import { strings } from '../services/Strings.js';
import { cameFrom } from '../stores/Preferences.js';
import styles from './ComingFrom.css';

interface ComingFromProps {
  /** The frameworks that the paragraphs are about, in their order */
  frameworks: { id: string; name: string }[];
  children: Fragment;
}

/** What a page's subject is called in the framework the reader knows */
export const ComingFrom = defineComponent<ComingFromProps>(({ props }) => {
  const notes = ref<HTMLElement>();
  return {
    template: html`
      <aside aria-label=${strings.comingFrom}>
        <label>
          ${strings.comingFrom}
          <select bind:value=${cameFrom}>
            ${repeat(props.frameworks, (one) => html`<option value=${one.id}>${one.name}</option>`, { key: 'id' })}
          </select>
        </label>
        <div class="notes" ${notes}>${props.children}</div>
      </aside>
    `,
    styles,
    onMount: () => {
      // The stylesheet shows the one that was chosen, and all of them where there is no script
      for (const { id, name } of untrack(() => props.frameworks)) {
        const text = notes.el.querySelector<HTMLElement>(':scope > p')!;
        const panel = document.createElement('div');
        panel.className = `from-${id}`;
        panel.role = 'tabpanel';
        panel.ariaLabel = name;
        text.dataset['name'] = name;
        text.replaceWith(panel);
        panel.append(text);
      }
    },
  };
});
