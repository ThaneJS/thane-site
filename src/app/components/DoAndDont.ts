import { defineComponent, html, type Fragment } from 'thane';
import styles from './DoAndDont.css';

/** What to do beside what not to do: two lists, each in an element of its own */
export const DoAndDont = defineComponent<{ children: Fragment }>(({ props }) => ({
  template: html`<div class="do-and-dont">${props.children}</div>`,
  styles,
}));
