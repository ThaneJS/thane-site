import { defineComponent, html, onCleanup, repeat, signal } from 'thane';
import type { TocEntry } from '../models/page.model.js';
import { building } from '../services/content.service.js';
import { strings } from '../strings.js';
import styles from './page-contents.component.css';

/** The headings of the page, with the one that is being read marked */
export const PageContents = defineComponent<{ entries: TocEntry[] }>(({ props }) => {
  const current = signal('');

  return {
    template: html`
      <nav aria-label=${strings.onThisPage}
        ><details open=${building || matchMedia('(min-width: 1181px)').matches}>
          <summary>${strings.onThisPage}</summary>
          <ul>
            ${repeat(
              props.entries,
              (entry) => html`
                <li class:deep=${entry.level === 3}>
                  <a href="#${entry.id}" class:current=${current() === entry.id}>${entry.text}</a>
                </li>
              `,
              { key: 'id' },
            )}
          </ul>
        </details></nav
      >
    `,
    styles,
    onMount: () => {
      const find = () => {
        let found = '';
        for (const { id } of props.entries) {
          const heading = document.getElementById(id);
          if (heading && heading.getBoundingClientRect().top < 140) found = id;
        }
        current(found);
      };
      let waiting = 0;
      const scrolled = () => {
        waiting ||= requestAnimationFrame(() => {
          waiting = 0;
          find();
        });
      };
      window.addEventListener('scroll', scrolled, { passive: true });
      scrolled();
      onCleanup(() => {
        window.removeEventListener('scroll', scrolled);
        cancelAnimationFrame(waiting);
      });
    },
  };
});
