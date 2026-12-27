import { defineComponent, html, ref, signal, when } from 'thane';

export const AlbumTitle = defineComponent(() => {
  const title = signal('Lisbon, March');
  const editing = signal(false);
  const field = ref<HTMLInputElement>();

  const edit = () => {
    editing(true); // the branch is on the page when this returns
    field.el.select();
  };

  return html`
    ${when(
      editing(),
      html`
        <form @submit.prevent=${editing(false)}>
          <label for="title">Title</label> <input id="title" ${field} bind:value=${title} />
          <button>Done</button>
        </form>
      `,
      html`<h3>${title()}</h3> <button class="quiet" @click=${edit}>Rename</button>`,
    )}
  `;
});
