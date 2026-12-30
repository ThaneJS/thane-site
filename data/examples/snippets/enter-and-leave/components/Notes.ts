import { css, defineComponent, html, ref, repeat, signal } from 'thane';

type Note = { id: number; text: string };

export const Notes = defineComponent(() => {
  const notes = signal<Note[]>([
    { id: 1, text: 'Order more Assam' },
    { id: 2, text: 'Clean the big kettle' },
  ]);
  const leaving = signal<number[]>([]);
  const text = signal('');
  const field = ref<HTMLInputElement>();
  let made = 2;

  const add = () => {
    if (text().trim()) notes([{ id: ++made, text: text().trim() }, ...notes()]);
    text('');
  };
  const leave = (note: Note) => {
    leaving([...leaving(), note.id]);
    field.el.focus();
  };
  // The animation of a note that came in ends here too, and that note stays
  const ended = (note: Note) => {
    if (!leaving().includes(note.id)) return;
    notes(notes().filter((one) => one !== note));
    leaving(leaving().filter((id) => id !== note.id));
  };

  return {
    template: html`
      <form @submit.prevent=${add}>
        <label for="note">Note</label>
        <input ${field} id="note" bind:value=${text} />
        <button>Add</button>
      </form>
      <ul>
        ${repeat(
          notes(),
          (note) => html`
            <li class:leaving=${leaving().includes(note.id)} @animationend=${ended(note)}>
              <span>${note.text}</span>
              <button class="quiet" aria-label="Remove ${note.text}" @click=${leave(note)}>Remove</button>
            </li>
          `,
          { key: 'id' },
        )}
      </ul>
    `,
    styles: css`
      ul {
        padding: 0;
        list-style: none;
      }
      li {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 0;
        border-bottom: 1px solid var(--line);
        animation: enter 200ms ease-out;
      }
      li.leaving {
        animation: leave 200ms ease-in forwards;
      }
      @keyframes enter {
        from {
          opacity: 0;
          translate: var(--slide, -24px) 0;
        }
      }
      @keyframes leave {
        to {
          opacity: 0;
          translate: var(--slide, 24px) 0;
        }
      }
      /* The fade stays, as the note waits for its end, and the movement goes */
      @media (prefers-reduced-motion: reduce) {
        li {
          --slide: 0;
        }
      }
    `,
  };
});
