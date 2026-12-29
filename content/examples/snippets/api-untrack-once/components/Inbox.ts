import { defineComponent, html, signal, untrack } from 'thane';

const unread = signal(3);

export const Inbox = defineComponent(() => {
  const atFirst = untrack(() => unread());

  return html`
    <p>${atFirst} unread when you came, ${unread()} now</p>
    <button @click=${unread(unread() + 1)}>A letter arrives</button>
  `;
});
