import { computed, defineComponent, effect, html, ref, signal, untrack, when } from 'thane';
import { navigate } from 'thane/router';
import type { SearchResult } from '../models/search.model.js';
import { loadIndex, search } from '../services/search.service.js';
import { closeSearch, searchStart } from '../services/search.store.js';
import { strings } from '../strings.js';
import styles from './search-dialog.component.css';
import { SearchResults } from './search-results.component.js';

const DISCUSSIONS = `${import.meta.env.THANE_SITE_REPOSITORY ?? ''}/issues/new?title=`;

/** The search over the page: a field, and results that the arrow keys move through */
export const SearchDialog = defineComponent(() => {
  const dialog = ref<HTMLDialogElement>();
  const field = ref<HTMLInputElement>();
  const text = signal(untrack(searchStart));
  const active = signal(0);
  const found = computed(async () => {
    const query = text();
    return search(query);
  });
  const results = computed<SearchResult[]>(() => found() ?? []);
  const count = computed(() => {
    if (text().trim() === '') return '';
    const { length } = results();
    return length === 1 ? '1 result' : `${length} results`;
  });

  const open = (result: SearchResult | undefined) => {
    closeSearch();
    if (result) navigate(result.href);
    else navigate(`/search?q=${encodeURIComponent(text())}`);
  };
  const move = (by: number) => {
    const { length } = results();
    if (length > 0) active((active() + by + length) % length);
  };
  const pressed = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') move(1);
    else if (event.key === 'ArrowUp') move(-1);
    else if (event.key === 'Enter') open(results()[active()]);
    else return;
    event.preventDefault();
  };

  return {
    template: html`
      <dialog
        aria-label=${strings.searchHint}
        ${dialog}
        @close=${closeSearch()}
        @click=${(event) => event.target === event.currentTarget && closeSearch()}
      >
        <div class="box">
          <div class="field-row">
            <i class="icon i-search"></i>
            <input
              ${field}
              type="search"
              role="combobox"
              aria-expanded="true"
              aria-controls="search-results"
              aria-activedescendant="search-result-${active()}"
              aria-label=${strings.searchHint}
              placeholder="An API, an error code, or a word from another framework"
              autocomplete="off"
              spellcheck="false"
              bind:value=${text}
              @input=${active(0)}
              @keydown=${pressed}
            />
            <button class="close" @click=${closeSearch()}>Esc</button>
          </div>
          <div class="scroll" @click=${(event) => (event.target as Element).closest('a') && closeSearch()}>
            ${when(results().length > 0, html`<div>${SearchResults({ results, active })}</div>`)}
            ${when(
              results().length === 0 && text().trim() !== '' && !found.loading(),
              html`
                <div class="none">
                  <p>Nothing here matches <b>${text()}</b>.</p>
                  <p>
                    Try one word, or the name it has in the framework you know. If the page is missing, you can
                    <a href="${DISCUSSIONS}${encodeURIComponent(`Missing page: ${text()}`)}">ask for it</a>.
                  </p>
                </div>
              `,
            )}
            ${when(
              text().trim() === '',
              html`
                <div class="none">
                  <p>Type the name of an export, an error code, a task, or paste a whole error message.</p>
                  <p
                    >Words of other frameworks work too: <code>useState</code>, <code>v-if</code>,
                    <code>ngFor</code>.</p
                  >
                </div>
              `,
            )}
            ${when(found.error(), (error) => html`<p class="none" role="alert">${error.message}</p>`)}
          </div>
          <p class="help"
            ><kbd>↑</kbd> <kbd>↓</kbd> to move, <kbd>Enter</kbd> to open <span role="status">${count()}</span></p
          >
        </div>
      </dialog>
    `,
    styles,
    onMount: () => {
      void loadIndex().catch(() => undefined);
      dialog.el.showModal();
      field.el.focus();
      field.el.select();
      effect(() => {
        dialog.el.querySelector(`#search-result-${active()}`)?.scrollIntoView({ block: 'nearest' });
      });
    },
  };
});
