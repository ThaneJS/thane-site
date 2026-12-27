import { computed, defineComponent, html, repeat, when, type ReadonlySignal } from 'thane';
import type { SearchResult } from '../models/search.model.js';
import styles from './search-results.component.css';

interface Group {
  kind: string;
  results: { result: SearchResult; at: number }[];
}

/** Results by kind, in the order of each kind's best. The one that Enter opens is marked */
export const SearchResults = defineComponent<{
  results: ReadonlySignal<SearchResult[]>;
  active: ReadonlySignal<number>;
  /** On a page of their own they are links, and not the options of a field */
  page?: boolean;
}>(({ props }) => {
  const groups = computed(() => {
    const byKind = new Map<string, Group>();
    for (const [at, result] of props.results().entries()) {
      const group = byKind.get(result.kind) ?? { kind: result.kind, results: [] };
      group.results.push({ result, at });
      byKind.set(result.kind, group);
    }
    return [...byKind.values()];
  });
  return {
    template: html`
      <div class="results" id="search-results" role=${props.page ? 'region' : 'listbox'} aria-label="Results">
        ${repeat(
          groups(),
          (group) => html`
            <div role="group" aria-label=${group.kind}>
              <p class="kind" aria-hidden="true">${group.kind}</p>
              ${repeat(
                group.results,
                (one) => html`
                  <a
                    role=${props.page ? undefined : 'option'}
                    id="search-result-${one.at}"
                    href=${one.result.href}
                    aria-selected=${props.page ? undefined : props.active() === one.at ? 'true' : 'false'}
                    class:active=${props.active() === one.at}
                  >
                    ${when(one.result.note, (note) => html`<small class="note">${note}</small>`)}
                    <strong>${one.result.title}</strong>
                    ${when(one.result.heading, (heading) => html`<span class="heading">${heading}</span>`)}
                    <span class="excerpt">${one.result.excerpt}</span>
                  </a>
                `,
                { key: (one) => one.result.href },
              )}
            </div>
          `,
          { key: 'kind' },
        )}
      </div>
    `,
    styles,
  };
});
