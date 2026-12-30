import { defineComponent, html, when } from 'thane';
import { vote, votes } from '../stores/Votes.js';

export const App = defineComponent(
  () => html`
    <h1>Tea of the month: Keemun</h1>
    ${when(votes, (number) => html`<p>${number} votes</p>`, {
      loading: html`<p>Counting…</p>`,
      failed: html`<p>The votes did not load.</p>`,
    })}
    <button @click=${vote()}>Vote for it</button>
    ${when(vote.error() ?? votes.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `,
);
