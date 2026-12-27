import { css, defineComponent, html, signal } from 'thane';
import { CupIcon } from './cup-icon.component.js';

const styles = css`
  svg {
    vertical-align: -0.2em;
  }
  h2 {
    color: var(--accent-text);
    font-size: 1.6rem;
  }
`;

export const TeaRoom = defineComponent(() => {
  const cups = signal(1);

  return {
    template: html`
      <h2>${CupIcon()} Tea room</h2>
      <p><button @click=${cups(cups() + 1)}>${CupIcon()} Another cup</button></p>
      <p>${CupIcon()} ${cups()} so far</p>
    `,
    styles,
  };
});
