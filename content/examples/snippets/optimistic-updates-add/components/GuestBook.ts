import { action, computed, css, defineComponent, html, repeat, signal, when } from 'thane';

type Entry = { id: number; text: string };

let entries: Entry[] = [{ id: 1, text: 'Lovely scones.' }];
const later = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Stand in for the server's two requests */
const loadEntries = async (): Promise<Entry[]> => {
  await later(300);
  return entries;
};
const saveEntry = async (text: string): Promise<void> => {
  await later(900);
  if (text.length > 20) throw new Error('that is over twenty letters');
  entries = [...entries, { id: entries.length + 1, text }];
};

export const GuestBook = defineComponent(() => {
  const draft = signal('');
  const book = computed(async () => loadEntries());

  const sign = action(async (text: string) => {
    book.optimistic((list) => [...list, { id: -Date.now(), text }]);
    draft('');
    try {
      await saveEntry(text);
    } catch (error) {
      // What was typed is given back, unless the visitor has gone on
      if (draft() === '') draft(text);
      throw error;
    }
  });
  const submit = () => {
    if (draft().trim()) sign(draft().trim());
  };

  return {
    template: html`
      <ul>
        ${repeat(book() ?? [], (entry) => html`<li>${entry.text} ${entry.id < 0 ? '(sending)' : ''}</li>`, { key: 'id' })}
      </ul>
      <form @submit.prevent=${submit}>
        <label for="entry">Your comment</label>
        <input id="entry" autocomplete="off" bind:value=${draft} /> <button>Sign</button>
      </form>
      ${when(sign.error() ?? book.error(), (error) => html`<p role="alert">Not saved: ${error.message}.</p>`)}
    `,
    styles: css`
      form {
        display: flex;
        gap: 8px;
        align-items: center;
      }
    `,
  };
});
