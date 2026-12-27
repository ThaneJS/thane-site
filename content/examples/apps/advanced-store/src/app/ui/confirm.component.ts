import { defineComponent, html, mount, unmount } from 'thane';
import { Modal } from './modal.component.js';

interface Question {
  title: string;
  text: string;
  /** What the button says that goes on with it */
  yes: string;
}

const ConfirmDialog = defineComponent<Question & { onAnswer: (yes: boolean) => void }>(
  ({ props }) => html`
    ${Modal({
      title: props.title,
      body: html`<p>${props.text}</p>`,
      actions: html`
        <button class="quiet" @click=${props.onAnswer(false)}>Cancel</button>
        <button @click=${props.onAnswer(true)}>${props.yes}</button>
      `,
      onClose: () => props.onAnswer(false),
    })}
  `,
);

/**
 * Asks, and waits for the answer: `if (await confirm({ … })) emptyBasket()`. The dialog is mounted beside the app, as
 * any handler may ask, and no page has to hold a place for it.
 */
// covers: Composition: a component mounted from code, and taken away again [mount, unmount]
export const confirm = (question: Question): Promise<boolean> =>
  new Promise((resolve) => {
    const target = document.body.appendChild(document.createElement('div'));
    const onAnswer = (yes: boolean): void => {
      unmount(dialog);
      target.remove();
      resolve(yes);
    };
    const dialog = mount(ConfirmDialog, { target, props: { ...question, onAnswer } });
  });
