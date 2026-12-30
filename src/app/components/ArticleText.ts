import { defineComponent, html, onCleanup, ref } from 'thane';
import type { PageText } from '../models/Page.js';
import { copyText } from '../services/Clipboard.js';
import { forgetPresses } from '../services/EarlyPress.js';
import { announce } from '../stores/Announcement.js';
import styles from './ArticleText.css';

const GLOSSARY = '/docs/reference/glossary#';

/** A table that is wider than its place scrolls there, and the page stays as it is */
const letTablesScroll = (text: HTMLElement): void => {
  for (const table of text.querySelectorAll('table:not(.table-scroll > table)')) {
    const place = document.createElement('div');
    place.className = 'table-scroll';
    place.tabIndex = 0;
    place.role = 'region';
    place.ariaLabel = [...table.querySelectorAll('th')].map((one) => one.textContent).join(', ') || 'Table';
    table.replaceWith(place);
    place.append(table);
  }
};

/** Each heading gives a link to itself, which is copied when it is pressed */
const addAnchors = (text: HTMLElement): void => {
  for (const heading of text.querySelectorAll(':is(h2, h3, h4)[id]')) {
    const link = document.createElement('a');
    link.className = 'anchor';
    link.href = `#${heading.id}`;
    link.ariaLabel = `Link to: ${heading.textContent}`;
    link.textContent = '#';
    link.addEventListener('click', () => {
      void copyText(link.href).catch(() => undefined);
      announce('Link copied');
    });
    heading.append(' ', link);
  }
};

/** A word of the glossary says what it means when it is pointed at */
const explainTerms = (text: HTMLElement, terms: Record<string, string>): void => {
  for (const [at, link] of text.querySelectorAll<HTMLAnchorElement>(`a[href^="${GLOSSARY}"]`).entries()) {
    const meaning = terms[link.getAttribute('href')!.slice(GLOSSARY.length)];
    if (!meaning) continue;
    const term = document.createElement('span');
    term.className = 'term';
    const tip = document.createElement('span');
    tip.id = `term-${at}`;
    tip.role = 'tooltip';
    tip.textContent = meaning;
    link.setAttribute('aria-describedby', tip.id);
    link.replaceWith(term);
    term.append(link, tip);
  }
};

/** Opens the folds around the element an address names, and shows the lines of code it names */
const reveal = (hash: string): void => {
  if (hash.length < 2) return;
  const [id, lines] = decodeURIComponent(hash.slice(1)).split(':');
  const target = document.getElementById(id!);
  if (!target) return;
  for (let fold = target.closest('details'); fold; fold = fold.parentElement?.closest('details') ?? null)
    fold.open = true;
  if (lines) target.dispatchEvent(new CustomEvent('show-lines', { detail: lines }));
  if (lines || target.closest('details')) target.scrollIntoView();
};

/** The text of a page */
export const ArticleText = defineComponent<{ page: PageText; terms: Record<string, string> }>(({ props }) => {
  const text = ref<HTMLElement>();
  return {
    template: html`
      <div class="content" class:wide=${props.page.layout === 'wide'} data-page=${props.page.path} ${text}>
        ${props.page.body}
      </div>
    `,
    styles,
    onMount: () => {
      letTablesScroll(text.el);
      // What is only of use with a pointer or a key is not in the file that the build writes of the page
      if (!document.prerendering) {
        addAnchors(text.el);
        explainTerms(text.el, props.terms);
      }
      const follow = () => reveal(location.hash);
      follow();
      window.addEventListener('hashchange', follow);
      onCleanup(() => {
        window.removeEventListener('hashchange', follow);
        forgetPresses();
      });
    },
  };
});
