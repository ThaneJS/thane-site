import { css, defineComponent, html } from 'thane';

export const Letter = defineComponent(() => ({
  template: html`
    <p>Dear Mrs Okafor,</p>
    <blockquote>The boiler is repaired, and the heating will be on by Friday.</blockquote>
    <p>Yours, the caretaker</p>
  `,
  styles: css`
    blockquote {
      margin: 0 0 12px;
      padding-left: var(--margin);
      border-left: 1px solid;
    }
  `,
}));
