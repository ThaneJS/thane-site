import { computed, definePage, effect, html, signal, when } from 'thane';
import type { SearchResult } from '../models/search.model.js';
import { search } from '../services/search.service.js';
import { SearchResults } from '../ui/search-results.component.js';
import styles from './search.page.css';

/** The search as a page, for a link that is shared: `/search?q=signal` */
export const SearchPage = definePage('/search', ({ route }) => {
  const text = signal(route.searchParams.get('q') ?? '');
  const found = computed(async () => {
    const query = text();
    return search(query, 60);
  });
  const results = computed<SearchResult[]>(() => found() ?? []);
  const count = computed(() => {
    const { length } = results();
    return length === 0
      ? 'Nothing was found. Fewer or other words may help.'
      : `${length} ${length === 1 ? 'result' : 'results'}`;
  });
  effect(() => {
    const query = text();
    history.replaceState(history.state, '', query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  });

  return {
    template: html`
      <main id="main" tabindex="-1">
        <h1>Search</h1>
        <label for="page-search">Docs, error codes, examples, benchmarks and posts</label>
        <input id="page-search" class="field" type="search" autocomplete="off" bind:value=${text} />
        <p class="count" role="status">${text().trim() === '' || found.loading() ? '' : count()}</p>
        ${SearchResults({ results, active: signal(-1), page: true })}
        ${when(found.error(), (error) => html`<p role="alert">${error.message}</p>`)}
      </main>
    `,
    styles,
  };
});
