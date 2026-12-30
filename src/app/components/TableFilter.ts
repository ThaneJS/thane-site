import { defineComponent, effect, html, ref, signal, type Fragment } from 'thane';
import styles from './TableFilter.css';

/** A field that narrows the table below it */
export const TableFilter = defineComponent<{ label: string; children: Fragment }>(({ props }) => {
  const text = signal('');
  const count = signal('');
  const table = ref<HTMLElement>();

  return {
    template: html`
      <p class="filter">
        <label>${props.label} <input type="search" bind:value=${text} autocomplete="off" /></label>
        <span role="status">${count()}</span>
      </p>
      <div ${table}>${props.children}</div>
    `,
    styles,
    onMount: () => {
      const rows = [...table.el.querySelectorAll<HTMLElement>('tbody tr')];
      effect(() => {
        const words = text().toLowerCase().split(/\s+/).filter(Boolean);
        for (const row of rows) {
          const about = row.textContent.toLowerCase();
          row.hidden = !words.every((word) => about.includes(word));
        }
        count(words.length > 0 ? `${rows.filter((row) => !row.hidden).length} of ${rows.length}` : '');
      });
    },
  };
});
