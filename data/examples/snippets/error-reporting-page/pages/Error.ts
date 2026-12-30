import { definePage, html } from 'thane';
import { report } from '../services/Report.js';

export const ErrorPage = definePage('error', ({ route }) => {
  report(route.error, 'page');

  return html`
    <h1>This page could not be opened</h1>
    <p>We have been told. Loading it again often helps, for example after a new version of the shop.</p>
    <button @click=${() => location.reload()}>Load the page again</button>
  `;
});
