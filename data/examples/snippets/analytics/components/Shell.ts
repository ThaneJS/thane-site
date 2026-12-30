import { defineComponent, html, repeat } from 'thane';
import { sent } from '../stores/Analytics.js';

export const Shell = defineComponent(
  () => html`
    <nav aria-label="Main"><a href="/">Teas</a> <a href="/about">About us</a> <a href="/visit?from=nav">Visit</a></nav>
    <router-outlet></router-outlet>
    <h2>Sent</h2>
    <ol>
      ${repeat(sent(), (entry) => html`<li><code>${entry.name}</code> ${entry.details}</li>`)}
    </ol>
  `,
);

export const NotFound = defineComponent(() => html`<h1>No such page</h1>`);
