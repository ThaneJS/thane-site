import { defineComponent, html, onCleanup, ref, repeat, signal } from 'thane';
import type { NavSection } from '../models/page.model.js';
import styles from './docs-sidebar.component.css';

/** Where the list was scrolled to, kept from page to page */
let scrolled = 0;

/** The tree of the docs, with the branch of the current page open */
export const DocsSidebar = defineComponent<{ sections: NavSection[]; path: string }>(({ props }) => {
  const open = signal(false);
  const list = ref<HTMLElement>();
  const holds = (section: NavSection): boolean =>
    section.href === props.path || section.groups.some((group) => group.pages.some((page) => page.href === props.path));

  return {
    template: html`
      <button class="toggle button small" aria-expanded=${open() ? 'true' : 'false'} @click=${open(!open())}>
        <i class="icon i-menu"></i> All docs
      </button>
      <nav aria-label="Pages of the docs" class:open=${open()} ${list}>
        ${repeat(
          props.sections,
          (section) => html`
            <details open=${holds(section)}>
              <summary>${section.title}</summary>
              ${repeat(
                section.groups,
                (group) => html`
                  <div class="group">
                    <p class:named=${group.title !== ''}>${group.title}</p>
                    <ul>
                      ${repeat(
                        group.pages,
                        (page) => html`
                          <li>
                            <a href=${page.href} aria-current=${page.href === props.path ? 'page' : null}
                              >${page.title}</a
                            >
                          </li>
                        `,
                        { key: 'href' },
                      )}
                    </ul>
                  </div>
                `,
                { key: 'title' },
              )}
            </details>
          `,
          { key: 'id' },
        )}
      </nav>
    `,
    styles,
    onMount: () => {
      list.el.scrollTop = scrolled;
      const current = list.el.querySelector<HTMLElement>('[aria-current]');
      if (current) {
        const { offsetTop } = current;
        if (offsetTop < scrolled || offsetTop > scrolled + list.el.clientHeight - 40) {
          list.el.scrollTop = offsetTop - list.el.clientHeight / 3;
        }
      }
      const keep = () => (scrolled = list.el.scrollTop);
      list.el.addEventListener('scroll', keep, { passive: true });
      onCleanup(keep);
    },
  };
});
