import { mount } from 'thane';
import { markActiveLinks, viewTransition } from 'thane/router';
import routes from './app/routes.js';
import { keepFocus } from './app/services/early-focus.service.js';
import { SiteShell } from './app/ui/site-shell.component.js';

/**
 * WebKit 26.6 crashes in a fade that starts on a page which is scrolled down, when the next one has long lines of code.
 * Its readers get the next page without the fade
 */
const isWebKit = navigator.vendor.startsWith('Apple');

// An example app that was reloaded: its addresses are its own, and the site has none of them. See `AT_THE_ROOT` in
// `scripts/lib/examples.ts`
const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
if (/^\/(apps|x)\//.test(window.name) && visit?.type === 'reload') {
  location.replace(`${window.name}?at=${encodeURIComponent(location.pathname + location.search + location.hash)}`);
} else {
  window.name = '';
  // Cloudflare writes the tag of its Web Analytics at the end of the page. The script reads its settings from the tag once
  // it runs, and by then the app has the page's body for itself
  const analytics = document.querySelector('script[data-cf-beacon]');
  if (analytics) document.head.append(analytics);
  markActiveLinks();
  keepFocus();
  mount(SiteShell, isWebKit ? { routes } : { routes, transition: viewTransition });
}
