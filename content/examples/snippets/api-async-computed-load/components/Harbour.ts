import { defineComponent, html, when } from 'thane';
import { berth, crew, ship } from '../stores/Harbour.js';

export const Harbour = defineComponent(
  () => html`
    <p>${ship()?.name ?? 'A ship'} <button @click=${berth(berth() + 1)}>The next ship</button></p>
    ${when(crew, (names) => html`<p aria-busy=${crew.loading()}>Crew: ${names.join(', ')}</p>`, {
      loading: html`<p>Looking up the crew</p>`,
      failed: html`<p role="alert">${crew.error()?.message}</p>`,
    })}
  `,
);
