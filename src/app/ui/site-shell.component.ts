import { computed, defineComponent, html, onCleanup, when } from 'thane';
import { currentPath } from 'thane/router';
import { announcement } from '../services/announcement.store.js';
import { openSearch, searchOpen } from '../services/search.store.js';
import { strings } from '../strings.js';
import { SearchHost } from './search-host.component.js';
import { SiteFooter } from './site-footer.component.js';
import { SiteHeader } from './site-header.component.js';
import styles from './site-shell.component.css';

/** What every page is in: the header, the page, the footer, and the search that opens over them */
export const SiteShell = defineComponent(() => {
  /** A page that is one tool fills the window, and an example in another site's frame stands alone */
  const alone = computed(() => currentPath() === '/embed');
  const tool = computed(() => alone() || currentPath() === '/playground' || /^\/learn\/./.test(currentPath()));
  return {
    template: html`
      <a class="skip" href="#main">${strings.skip}</a>
      ${when(!alone(), html`<div class="header">${SiteHeader({})}</div>`)}
      <router-outlet></router-outlet>
      ${when(!tool(), html`<div>${SiteFooter({})}</div>`)}
      <p class="visually-hidden" role="status">${announcement()}</p>
      ${when(searchOpen(), html`<div>${SearchHost({})}</div>`)}
    `,
    styles,
    onMount: () => {
      const pressed = (event: KeyboardEvent) => {
        const typing = (event.target as Element).closest?.('input, textarea, select, [contenteditable="true"]');
        const palette = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
        if (palette || (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey)) {
          event.preventDefault();
          openSearch();
        }
      };
      window.addEventListener('keydown', pressed);
      onCleanup(() => window.removeEventListener('keydown', pressed));
    },
  };
});
