import { defineComponent, html, ref, signal } from 'thane';

export const LeaveTour = defineComponent(() => {
  const dialog = ref<HTMLDialogElement>();
  const answer = signal('');

  return html`
    <button @click=${dialog.el.showModal()}>Leave the tour</button>
    <p>${answer() === 'leave' ? 'You have left the tour.' : 'You are on the tour of 14:00.'}</p>
    <dialog ${dialog} aria-labelledby="leave" @close=${answer(dialog.el.returnValue)}>
      <form method="dialog">
        <h3 id="leave">Leave the tour of 14:00?</h3>
        <button value="stay" class="quiet">Stay</button> or <button value="leave">leave</button>
      </form>
    </dialog>
  `;
});
