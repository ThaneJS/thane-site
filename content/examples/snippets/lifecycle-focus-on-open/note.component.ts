import { defineComponent, html, ref, signal, when, type Signal } from 'thane';

const NoteField = defineComponent<{ text: Signal<string> }>(({ props }) => {
  const input = ref<HTMLInputElement>();

  return {
    template: html`<label>Note <input ${input} bind:value=${props.text} /></label>`,
    onMount: () => input.el.select(),
  };
});

export const Delivery = defineComponent(() => {
  const note = signal('Leave it with the neighbour');
  const editing = signal(false);

  return html`
    ${when(editing(), NoteField({ text: note }), html`<p>${note()}</p>`)}
    <button @click=${editing(!editing())}>${editing() ? 'Done' : 'Change the note'}</button>
  `;
});
