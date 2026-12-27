import { defineComponent, html, when } from 'thane';
import { shownPage } from '../services/content.service.js';
import styles from './site-footer.component.css';

const REPOSITORY = import.meta.env.THANE_SITE_REPOSITORY ?? '';
const VERSION = import.meta.env.THANE_SITE_VERSION ?? '';

export const SiteFooter = defineComponent(() => ({
  template: html`
    <footer>
      <div class="columns">
        <div class="about">
          <strong><img src="/logo.svg" alt="" width="44" height="44" loading="lazy" /> Thane</strong>
          <p>The TypeScript UI framework whose build refuses reactive mistakes. If it builds, it updates.</p>
          ${when(
            shownPage()?.script,
            (size) => html`<p class="own">This page: ${size} KB of script, built with Thane ${VERSION}.</p>`,
          )}
        </div>
        <nav aria-labelledby="footer-learn">
          <h2 id="footer-learn">Learn</h2>
          <a href="/learn">Tutorial</a>
          <a href="/docs/start/quick-start">Quick start</a>
          <a href="/examples">Examples</a>
          <a href="/playground">Playground</a>
        </nav>
        <nav aria-labelledby="footer-docs">
          <h2 id="footer-docs">Docs</h2>
          <a href="/docs">All docs</a>
          <a href="/docs/reference/api">API reference</a>
          <a href="/errors">Error codes</a>
          <a href="/docs/reference/cheat-sheet">Cheat sheet</a>
          <a href="/docs/concepts/known-limitations">Known limitations</a>
        </nav>
        <nav aria-labelledby="footer-evidence">
          <h2 id="footer-evidence">Evidence</h2>
          <a href="/benchmarks">Benchmarks</a>
          <a href="/compare">Comparisons</a>
          <a href="/agents">Thane for agents</a>
          <a href="/blog">Blog</a>
        </nav>
        <nav aria-labelledby="footer-project">
          <h2 id="footer-project">Project</h2>
          <a href=${REPOSITORY}>GitHub</a>
          <a href="/community">Community</a>
          <a href="/brand">Brand</a>
          <a href="${REPOSITORY}/blob/master/SECURITY.md">Security policy</a>
          <a href="${REPOSITORY}/blob/master/LICENSE">MIT licence</a>
        </nav>
        <nav aria-labelledby="footer-machines">
          <h2 id="footer-machines">For machines</h2>
          <a href="/llms.txt">llms.txt</a>
          <a href="/AGENTS.md">AGENTS.md</a>
          <a href="/api.json">api.json</a>
          <a href="/errors.json">errors.json</a>
          <a href="/rss.xml">RSS</a>
        </nav>
      </div>
    </footer>
  `,
  styles,
}));
