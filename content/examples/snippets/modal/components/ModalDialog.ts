import { css, defineComponent, html, ref, type Fragment } from 'thane';

type ModalDialogProps = {
  heading: string;
  body: Fragment;
  confirm: string;
  /** Called once, when it has closed: `true` for the confirm button, `false` for every other way out */
  onClose: (confirmed: boolean) => void;
};

export const ModalDialog = defineComponent<ModalDialogProps>(({ props }) => {
  const dialog = ref<HTMLDialogElement>();

  return {
    template: html`
      <dialog
        ${dialog}
        aria-labelledby="modal-heading"
        @click.self=${dialog.el.close()}
        @close=${props.onClose(dialog.el.returnValue === 'confirm')}
      >
        <form method="dialog">
          <h2 id="modal-heading">${props.heading}</h2>
          ${props.body}
          <p class="actions">
            <button class="quiet" autofocus>Go back</button>
            <button value="confirm">${props.confirm}</button>
          </p>
        </form>
      </dialog>
    `,
    styles: css`
      dialog {
        max-width: min(26rem, 100vw - 2rem);
        padding: 0;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--page);
        color: var(--ink);
      }
      dialog::backdrop {
        background: rgb(0 0 0 / 55%);
      }
      form {
        padding: 24px;
      }
      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 20px;
      }
      @media (prefers-reduced-motion: no-preference) {
        dialog {
          transition:
            opacity 160ms,
            translate 160ms;

          @starting-style {
            opacity: 0;
            translate: 0 12px;
          }
        }
      }
    `,
    onMount: () => dialog.el.showModal(),
  };
});
