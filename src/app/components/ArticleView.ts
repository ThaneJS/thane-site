import { computed, defineComponent, html, repeat, when } from 'thane';
import { setMeta } from 'thane/router';
import { site } from '../../../site.config.js';
import type { PageText, SiteData } from '../models/Page.js';
import { strings } from '../services/Strings.js';
import { ArticleText } from './ArticleText.js';
import styles from './ArticleView.css';
import { CopyButton } from './CopyButton.js';
import { DocsSidebar } from './DocsSidebar.js';
import { PageContents } from './PageContents.js';

const issue = (title: string, body: string): string =>
  `${site.repository}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
const addressOf = ({ path }: PageText): string => `${site.url}${path}`;

/** What the page says of itself in one line: its status, the version it came with, the one it was checked against */
const PageFacts = defineComponent<{ page: PageText }>(({ props }) => {
  const status = computed(() => props.page.status as keyof typeof strings.status | undefined);
  return html`
    <p class="facts">
      ${when(
        status(),
        (one) => html`<span class="status ${one}" title=${strings.statusMeaning[one]}>${strings.status[one]}</span>`,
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
  `;
});

/** Copying the page for an agent, reading its source, and saying what is wrong with it */
const PageActions = defineComponent<{ page: PageText }>(
  ({ props }) => html`
    <div class="actions">
      ${CopyButton({
        text: async () => (await fetch(props.page.markdown!)).text(),
        label: strings.copyPage,
        word: strings.copyPage,
        look: 'button small',
      })}
      <a class="button small" href=${props.page.markdown} data-native>${strings.viewMarkdown}</a>
      <a class="plain" href=${props.page.edit}>${strings.edit}</a>
      <a class="plain" href=${issue(`Docs: ${props.page.title}`, `Page: ${addressOf(props.page)}\n\nWhat is wrong:\n`)}>
        ${strings.report}
      </a>
    </div>
  `,
);

const Helpful = defineComponent<{ page: PageText }>(
  ({ props }) => html`
    <p class="helpful">
      <span>${strings.helpful}</span>
      <a
        class="button small"
        href=${issue(`Helpful: ${props.page.title}`, `${addressOf(props.page)}\n\nWhat helped:\n`)}
      >
        ${strings.yes}
      </a>
      <a
        class="button small"
        href=${issue(`Not helpful: ${props.page.title}`, `${addressOf(props.page)}\n\nWhat I was looking for:\n`)}
      >
        ${strings.no}
      </a>
    </p>
  `,
);

/** A page of text, with the site's parts for that kind of page around it */
export const ArticleView = defineComponent<{ page: PageText; about: SiteData }>(({ props }) => {
  const page = computed(() => props.page);
  const wide = computed(() => page().layout === 'wide');
  const docs = computed(() => page().layout === 'docs');
  const headings = computed(() => page().headings.filter(({ level }) => level < 4));

  setMeta({
    // The first page's title is the name of the site
    ...(page().path === '/' ? { title: site.fullName } : {}),
    image: { url: page().image, width: 1200, height: 630, alt: `${page().title}, Thane framework` },
    type: page().kind === 'page' ? 'website' : 'article',
    jsonLd: page().structured,
  });

  return {
    template: html`
      <div class="frame ${page().layout}">
        ${when(docs(), html`${DocsSidebar({ sections: props.about.navigation, path: page().path })}`)}
        <main id="main" tabindex="-1">
          ${when(
            !wide(),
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
          ${when(
            !wide() && headings().length > 1,
            html`<div class="narrow-contents">${PageContents({ entries: headings() })}</div>`,
          )}
          ${ArticleText({ page: page(), terms: props.about.terms })}
          ${when(
            page().related,
            (related) => html`
              <section class="related" aria-labelledby="related">
                <h2 id="related">${strings.related}</h2>
                <ul>
                  ${repeat(
                    related,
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
          ${when(!wide(), html`${Helpful({ page: page() })}`)}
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
          docs(),
          html`<div class="contents"
            >${when(headings().length > 1, html`<div>${PageContents({ entries: headings() })}</div>`)}</div
          >`,
        )}
      </div>
    `,
    styles,
  };
});
