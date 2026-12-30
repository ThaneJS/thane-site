import { action, css, defineComponent, html, ref, signal, when } from 'thane';
import { renameList } from '../services/Api.js';

export const RenameList = defineComponent(() => {
  const dialog = ref<HTMLDialogElement>();
  const name = signal('Books for the train');
  const draft = signal('');
  const save = action(async () => {
    await renameList(draft());
    name(draft());
    dialog.el.close();
  });
  const open = () => {
    draft(name());
    dialog.el.showModal();
  };

  return {
    template: html`
      <h2>${name()}</h2>
      <button @click=${open}>Rename</button>
      <dialog ${dialog} aria-labelledby="rename-heading">
        <form @submit.prevent=${save}>
          <h2 id="rename-heading">Rename this list</h2>
          <p>Try “Winter reading”, which is taken.</p>
          <label for="list-name">Name</label>
          <input id="list-name" required bind:value=${draft} />
          ${when(save.error(), (error) => html`<p role="alert">${error.message}</p>`)}
          <p class="actions">
            <button disabled=${save.pending()}>${save.pending() ? 'Saving…' : 'Save'}</button>
            <button type="button" class="quiet" @click=${dialog.el.close()}>Cancel</button>
          </p>
        </form>
      </dialog>
    `,
    styles: css`
      dialog {
        padding: 24px;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--page);
        color: var(--ink);
      }
      .actions {
        display: flex;
        gap: 8px;
        margin-top: 16px;
      }
    `,
  };
});
