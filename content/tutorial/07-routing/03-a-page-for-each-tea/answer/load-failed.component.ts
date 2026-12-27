import { defineComponent, html } from 'thane';
import { Message } from './message.component.js';
import { teas } from './teas.store.js';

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
