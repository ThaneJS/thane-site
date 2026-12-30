import { defineComponent, html, signal } from 'thane';
import { currentPath, isActive } from 'thane/router';
import { site } from '../../../site.config.js';
import { VERSION } from '../services/Version.js';
import { nextTheme, theme } from '../stores/Preferences.js';
import { openSearch } from '../stores/Search.js';
import { strings } from '../services/Strings.js';
import styles from './SiteHeader.css';

/** Asked for when the site is built. Without an answer the header has none */
const STARS = import.meta.env.THANE_SITE_STARS ?? '';

export const SiteHeader = defineComponent(() => {
  const open = signal(false);
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';

  // A link closes the menu it was in. The address changes while the drawer is open, and only then
  const followed = (event: Event) => {
    if ((event.target as Element).closest('a')) open(false);
  };

  return {
    template: html`
      <header class="bar">
        <a class="brand" href="/" aria-label="Thane, the TypeScript UI framework: home">
          <img src="/logo.svg" alt="" width="36" height="36" />
          <span>Thane</span>
        </a>
        <nav id="site-menu" class:open=${open()} aria-label="Main" @click=${followed}>
          <a href="/learn" class:active=${isActive('/learn/*') || currentPath() === '/learn'}>Learn</a>
          <a href="/docs" class:active=${isActive('/docs/*') || currentPath() === '/docs'}>Docs</a>
          <a href="/examples" class:active=${isActive('/examples/*') || currentPath() === '/examples'}>Examples</a>
          <a href="/playground" class:active=${currentPath() === '/playground'}>Playground</a>
          <a href="/benchmarks" class:active=${isActive('/benchmarks/*') || currentPath() === '/benchmarks'}
            >Benchmarks</a
          >
          <a href="/agents" class:active=${currentPath() === '/agents'}>Agents</a>
        </nav>
        <div class="tools">
          <button class="search" @click=${openSearch()} aria-keyshortcuts="Control+K Meta+K /">
            <i class="icon i-search"></i>
            <span class="word">${strings.search}</span>
            <kbd>${shortcut}</kbd>
          </button>
          <a class="version" href="/docs/project/releases">${VERSION}</a>
          <a class="tool" href=${site.repository} aria-label="Thane on GitHub${STARS && `, ${STARS} stars`}">
            <i class="icon i-github"></i>
            <span class="stars">${STARS}</span>
          </a>
          <button class="tool" @click=${nextTheme} title=${strings.theme[theme()]} aria-label=${strings.theme[theme()]}>
            <i class="icon i-${theme() === 'system' ? 'system' : theme() === 'dark' ? 'moon' : 'sun'}"></i>
          </button>
          <button
            class="tool menu"
            aria-expanded=${open() ? 'true' : 'false'}
            aria-controls="site-menu"
            aria-label=${open() ? strings.close : strings.menu}
            @click=${open(!open())}
          >
            <i class="icon i-${open() ? 'close' : 'menu'}"></i>
          </button>
        </div>
      </header>
    `,
    styles,
  };
});
