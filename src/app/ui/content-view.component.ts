import { computed, defineComponent, html, onCleanup, ref, repeat, when } from 'thane';
import type { NavSection, PageData } from '../models/page.model.js';
import { announce } from '../services/announcement.store.js';
import { copyText } from '../services/clipboard.service.js';
import { reveal, startIslands } from '../services/islands.service.js';
import { cameFrom } from '../services/preferences.store.js';
import { strings } from '../strings.js';
import styles from './content-view.component.css';
import { CopyButton } from './copy-button.component.js';
import { DocsSidebar } from './docs-sidebar.component.js';
import { PageContents } from './page-contents.component.js';

const REPOSITORY = import.meta.env.THANE_SITE_REPOSITORY ?? '';

const FRAMEWORKS = [
  { id: 'react', name: 'React' },
  { id: 'vue', name: 'Vue' },
  { id: 'svelte', name: 'Svelte' },
  { id: 'solid', name: 'Solid' },
  { id: 'angular', name: 'Angular' },
];

const issue = (title: string, body: string): string =>
  `${REPOSITORY}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;

/** What the page says of itself in one line: its status, the version it came with, the one it was checked against */
const PageFacts = defineComponent<{ page: PageData }>(
  ({ props }) => html`
    <p class="facts">
      ${when(
        props.page.status,
        (status) =>
          html`<span class="status ${status}" title=${strings.statusMeaning[status]}>${strings.status[status]}</span>`,
      )}
      ${when(props.page.since, (since) => html`<span>Added in ${since}</span>`)}
      ${when(props.page.date, (date) => html`<time datetime=${date}>${date}</time>`)}
      ${when(props.page.author, (author) => html`<span>${author}</span>`)}
      ${when(
        props.page.checkedVersion,
        html`
          <span>
            Checked against ${props.page.checkedVersion} on
            <time datetime=${props.page.checkedDate}>${props.page.checkedDate}</time>
          </span>
        `,
      )}
    </p>
  `,
);

/** Copying the page for an agent, reading its source, and saying what is wrong with it */
const PageActions = defineComponent<{ page: PageData }>(
  ({ props }) => html`
    <div class="actions">
      ${CopyButton({
        text: async () => (await fetch(props.page.twin)).text(),
        label: strings.copyPage,
        word: strings.copyPage,
        look: 'button small',
      })}
      <a class="button small" href=${props.page.twin} data-native>${strings.viewMarkdown}</a>
      ${when(props.page.edit, (edit) => html`<a class="plain" href=${edit}>${strings.edit}</a>`)}
      <a class="plain" href=${issue(`Docs: ${props.page.title}`, `Page: ${props.page.canonical}\n\nWhat is wrong:\n`)}>
        ${strings.report}
      </a>
    </div>
  `,
);

const ComingFrom = defineComponent<{ notes: Partial<Record<string, string>> }>(({ props }) => {
  const box = ref<HTMLElement>();
  return {
    template: html`
      <aside class="coming-from" aria-label=${strings.comingFrom}>
        <label>
          ${strings.comingFrom}
          <select bind:value=${cameFrom}>
            ${repeat(FRAMEWORKS, (one) => html`<option value=${one.id}>${one.name}</option>`, { key: 'id' })}
          </select>
        </label>
        <div class="notes" ${box}></div>
      </aside>
    `,
    onMount: () => {
      // Each note is the build's own HTML. The stylesheet shows the one that was chosen, and all of them without a script
      for (const { id, name } of FRAMEWORKS) {
        const text = props.notes[id];
        if (!text) continue;
        const note = document.createElement('p');
        note.className = `from-${id}`;
        note.innerHTML = `<b>${name}:</b> ${text}`;
        box.el.append(note);
      }
    },
  };
});

const Helpful = defineComponent<{ page: PageData }>(
  ({ props }) => html`
    <p class="helpful">
      <span>${strings.helpful}</span>
      <a
        class="button small"
        href=${issue(`Helpful: ${props.page.title}`, `${props.page.canonical}\n\nWhat helped:\n`)}
      >
        ${strings.yes}
      </a>
      <a
        class="button small"
        href=${issue(`Not helpful: ${props.page.title}`, `${props.page.canonical}\n\nWhat I was looking for:\n`)}
      >
        ${strings.no}
      </a>
    </p>
  `,
);

/** A page of text: its article, with the site's parts for that kind of page around it */
export const ContentView = defineComponent<{ page: PageData; article: HTMLElement; navigation: NavSection[] }>(
  ({ props }) => {
    const host = ref<HTMLElement>();
    const page = computed(() => props.page);

    return {
      template: html`
        <div class="frame ${page().layout}">
          ${when(page().layout === 'docs', html`${DocsSidebar({ sections: props.navigation, path: page().path })}`)}
          <main id="main" tabindex="-1">
            ${when(
              page().layout !== 'wide',
              html`
                <div class="head">
                  ${when(
                    page().crumbs.length > 0,
                    html`
                      <nav class="crumbs" aria-label="Breadcrumb">
                        <ol>
                          ${repeat(page().crumbs, (crumb) => html`<li><a href=${crumb.href}>${crumb.title}</a></li>`, {
                            key: 'href',
                          })}
                        </ol>
                      </nav>
                    `,
                  )}
                  <h1>${page().heading ?? page().title}</h1>
                  <p class="summary">${page().description}</p>
                  ${PageFacts({ page: page() })} ${PageActions({ page: page() })}
                </div>
              `,
            )}
            ${when(page().comingFrom, (notes) => html`<div class="from">${ComingFrom({ notes })}</div>`)}
            ${when(
              page().layout !== 'wide' && page().toc.length > 1,
              html`<div class="narrow-contents">${PageContents({ entries: page().toc })}</div>`,
            )}
            <div class="article" ${host}></div>
            ${when(
              page().related.length > 0,
              html`
                <section class="related" aria-labelledby="related">
                  <h2 id="related">${strings.related}</h2>
                  <ul>
                    ${repeat(
                      page().related,
                      (link) => html`
                        <li>
                          <a href=${link.href}>${link.title}</a>
                          <span>${link.description}</span>
                        </li>
                      `,
                      { key: 'href' },
                    )}
                  </ul>
                </section>
              `,
            )}
            ${when(page().layout !== 'wide', html`${Helpful({ page: page() })}`)}
            ${when(
              page().previous || page().next,
              html`
                <nav class="steps" aria-label="Previous and next page">
                  ${when(
                    page().previous,
                    (link) =>
                      html`<a class="previous" href=${link.href}><small>${strings.previous}</small>${link.title}</a>`,
                  )}
                  ${when(
                    page().next,
                    (link) => html`<a class="next" href=${link.href}><small>${strings.next}</small>${link.title}</a>`,
                  )}
                </nav>
              `,
            )}
          </main>
          ${when(
            page().layout === 'docs',
            html`<div class="contents"
              >${when(page().toc.length > 1, html`<div>${PageContents({ entries: page().toc })}</div>`)}</div
            >`,
          )}
        </div>
      `,
      styles,
      onMount: () => {
        const { article } = props;
        host.el.replaceChildren(article);
        onCleanup(startIslands(article));
        const follow = () => reveal(location.hash);
        // A section inside a fold or a tab is opened when the address names it
        follow();
        window.addEventListener('hashchange', follow);
        onCleanup(() => window.removeEventListener('hashchange', follow));

        const clicked = (event: Event) => {
          const anchor = (event.target as Element).closest<HTMLAnchorElement>('a.anchor');
          if (!anchor) return;
          void copyText(anchor.href).catch(() => undefined);
          announce('Link copied');
        };
        article.addEventListener('click', clicked);
        onCleanup(() => article.removeEventListener('click', clicked));
      },
    };
  },
);
