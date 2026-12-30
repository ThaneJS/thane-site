import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import type { ListGroup, ListRow } from '../models/Page.js';
import styles from './PageList.css';

const has = ({ title, text = '', badge = '' }: ListRow, words: string[]): boolean => {
  const about = `${title} ${text} ${badge}`.toLowerCase();
  return words.every((word) => about.includes(word));
};

/** Pages with a line on each, in groups. A long list has a field that narrows it */
export const PageList = defineComponent<{ groups: ListGroup[]; filter?: string }>(({ props }) => {
  const text = signal('');
  const words = computed(() => text().toLowerCase().split(/\s+/).filter(Boolean));
  const found = computed(() =>
    props.groups
      .map((group) => ({ ...group, rows: group.rows.filter((row) => has(row, words())) }))
      .filter(({ rows }) => rows.length > 0),
  );
  const count = (groups: ListGroup[]): number => groups.reduce((sum, { rows }) => sum + rows.length, 0);

  return {
    template: html`
      ${when(
        props.filter,
        (label) => html`
          <p class="filter">
            <label>${label} <input type="search" bind:value=${text} autocomplete="off" /></label>
            <span role="status">${words().length > 0 ? `${count(found())} of ${count(props.groups)}` : ''}</span>
          </p>
        `,
      )}
      ${repeat(
        found(),
        (group) => html`
          <section class=${group.rows[0]?.text ? 'index' : 'docs-area'}>
            ${when(group.title, (title) => html`<h2 id=${group.id}>${title}</h2>`)}
            <ul class=${group.rows[0]?.text ? 'index-list' : ''}>
              ${repeat(
                group.rows,
                (row) => html`
                  <li>
                    <a href=${row.href}
                      >${when(row.code, html`<code>${row.title}</code>`, html`<span>${row.title}</span>`)}</a
                    >
                    ${when(row.badge, (badge) => html`<span class="badge">${badge}</span>`)}
                    ${when(row.text, (about) => html`<span class="about">${about}</span>`)}
                  </li>
                `,
                { key: 'href' },
              )}
            </ul>
          </section>
        `,
        { key: (group) => group.id ?? '' },
      )}
    `,
    styles,
  };
});
