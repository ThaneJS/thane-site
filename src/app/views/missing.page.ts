import { computed, defineComponent, html, repeat, signal, untrack, when } from 'thane';
import { currentPath, navigate } from 'thane/router';
import styles from './missing.page.css';

/** The words of an address, for a search: `/docs/guide/sginals` is "sginals" */
const wordsOf = (path: string): string =>
  (path.split('/').filter(Boolean).at(-1) ?? '').replace(/[-_.]+/g, ' ').replace(/ html$/, '');

/** The page for an address that nothing has: it looks for what was meant */
export const MissingPage = defineComponent(() => {
  const text = signal(wordsOf(untrack(currentPath)));
  const near = computed(async () => {
    const path = currentPath();
    return (await import('../services/search.service.js')).nearestPages(path);
  });

  return {
    template: html`
      <main id="main" tabindex="-1">
        <p class="code">404</p>
        <h1>There is no page at this address</h1>
        <p class="path"><code>${currentPath()}</code></p>
        <form role="search" @submit.prevent=${navigate(`/search?q=${encodeURIComponent(text())}`)}>
          <label for="missing-search">Search the site</label>
          <span class="row">
            <input id="missing-search" class="field" type="search" bind:value=${text} />
            <button class="button primary">Search</button>
          </span>
        </form>
        ${when(
          near()?.length,
          html`
            <section>
              <h2>Did you mean</h2>
              <ul>
                ${repeat(
                  near() ?? [],
                  (page) => html`<li><a href=${page.href}>${page.title}</a> <span>${page.href}</span></li>`,
                  { key: 'href' },
                )}
              </ul>
            </section>
          `,
        )}
        ${when(near.error(), html`<p>The search could not be loaded. The links below still work.</p>`)}
        <p class="areas">
          <a href="/docs">Docs</a> <a href="/errors">Error codes</a> <a href="/examples">Examples</a>
          <a href="/playground">Playground</a> <a href="/">Home</a>
        </p>
      </main>
    `,
    styles,
  };
});
