import { defineComponent, html, ref, repeat, signal, type Signal } from 'thane';
import { ActionMenu } from './action-menu.component.js';

type Book = { id: number; title: string; read: boolean };

export const ReadingList = defineComponent(() => {
  // Each book is a signal of its own: marking one leaves its row, and the menu in it, where they are
  const books = signal<Signal<Book>[]>([
    signal({ id: 1, title: 'The Left Hand of Darkness', read: false }),
    signal({ id: 2, title: 'Cry, the Beloved Country', read: true }),
    signal({ id: 3, title: 'Middlemarch', read: false }),
  ]);
  const heading = ref<HTMLHeadingElement>();
  const flip = (book: Signal<Book>) => book({ ...book(), read: !book().read });
  const remove = (book: Signal<Book>) => {
    books(books().filter((one) => one !== book));
    heading.el.focus(); // the button that had the focus is gone
  };

  return html`
    <h2 ${heading} tabindex="-1">Books on the shelf</h2>
    <ul>
      ${repeat(
        books(),
        (book) => html`
          <li>
            ${book().title}${book().read ? ', read' : ''}
            ${ActionMenu({
              label: `Actions for ${book().title}`,
              items: [
                { label: book().read ? 'Mark as unread' : 'Mark as read', run: () => flip(book) },
                { label: 'Remove', run: () => remove(book) },
              ],
            })}
          </li>
        `,
        { key: (book) => book().id },
      )}
    </ul>
  `;
});
