import { css, defineComponent, html, onCleanup, ref, type Fragment } from 'thane';

interface ModalProps {
  title: string;
  /** Slots: what the dialog says, and its buttons */
  body: Fragment;
  actions?: Fragment;
  onClose: () => void;
}

/**
 * A modal dialog. The browser's own `<dialog>` keeps the focus inside, closes on Escape and covers the page. What it
 * leaves to the app is here: a click beside it closes it, and the focus goes back to what opened it.
 */
// covers: Composition: a modal from reusable parts, with slots [html]
export const Modal = defineComponent<ModalProps>(({ props }) => {
  const dialog = ref<HTMLDialogElement>();
  return {
    template: html`
      <dialog ${dialog} aria-labelledby="modal-title" @close=${props.onClose()} @click.self=${dialog.el.close()}>
        <div>
          <h2 id="modal-title">${props.title}</h2>
          ${props.body}
          <footer>${props.actions}</footer>
        </div>
      </dialog>
    `,
    styles: css`
      dialog {
        width: min(440px, calc(100vw - 32px));
        padding: 0;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--raised);
        color: var(--ink);
        box-shadow: var(--shadow);
      }
      dialog::backdrop {
        background: rgb(6 8 20 / 60%);
      }
      div {
        display: grid;
        gap: 16px;
        padding: 24px;
      }
      h2 {
        font-size: 1.5rem;
      }
      footer {
        display: flex;
        gap: 12px;
        justify-content: flex-end;
      }
    `,
    // covers: DOM access: focus in a modal, and back to where it was [ref, onCleanup]
    onMount: () => {
      const opener = document.activeElement;
      dialog.el.showModal();
      // While the dialog is there, nothing behind it takes the focus: a moment later it is gone
      onCleanup(() => queueMicrotask(() => (opener as HTMLElement | null)?.focus()));
    },
  };
});
