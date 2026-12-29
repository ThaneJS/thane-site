import { definePage, effect, html, signal } from 'thane';
import { setMeta } from 'thane/router';

export const InboxPage = definePage('/', () => {
  const unread = signal(3);
  const title = signal('');
  effect(() => {
    setMeta({ title: unread() > 0 ? `(${unread()}) Inbox` : 'Inbox' });
    title(document.title);
  });

  return html`
    <h1>Inbox</h1>
    <p>The tab says: <strong>${title()}</strong></p>
    <button disabled=${unread() === 0} @click=${unread(unread() - 1)}>Read a letter</button>
  `;
});
