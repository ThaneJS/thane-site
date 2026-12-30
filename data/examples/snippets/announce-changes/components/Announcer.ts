import { css, defineComponent, html, signal } from 'thane';

const sentence = signal('');

/** Has a screen reader say something, once it has finished what it is saying */
export const announce = (text: string) => {
  sentence('');
  setTimeout(() => sentence(text), 50); // the same sentence twice is a change this way
};

/** The region that is listened to: one for the app, in the shell, there before anything is said */
export const Announcer = defineComponent(() => ({
  template: html`<p role="status">${sentence()}</p>`,
  styles: css`
    p {
      min-height: 1.5em;
      margin-top: 12px;
      color: var(--quiet);
    }
  `,
}));
