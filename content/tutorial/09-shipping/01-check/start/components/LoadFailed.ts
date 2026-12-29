import { defineComponent, html } from 'thane';
import { Message } from './Message.js';
import { teas } from '../stores/Teas.js';

export const LoadFailed = defineComponent(
  () => html`
    ${Message({
      title: 'The teas did not load',
      body: html`
        <p role="alert">${teas.error()?.message}</p>
        <button @click=${teas.reload()}>Try again</button>
      `,
    })}
  `,
);
