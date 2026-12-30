import { definePage, html } from 'thane';
import { setMeta } from 'thane/router';
import { findConcert } from '../services/Api.js';

export const ConcertsPage = definePage(
  '/',
  () => html`
    <h1>This week</h1>
    <ul>
      <li><a href="/concerts/1">Monday</a></li>
      <li><a href="/concerts/2">Thursday</a></li>
      <li><a href="/concerts/3">Saturday, which was cancelled</a></li>
      <li><a href="/concerts/4">Sunday, which breaks the server</a></li>
    </ul>
  `,
);

export const ConcertPage = definePage(
  '/concerts/:id',
  async ({ params }, signal) => findConcert(params.id, signal),
  ({ data }) => {
    setMeta({ title: data.title });
    return html`
      <h1>${data.title}</h1>
      <p>In the ${data.hall}</p>
    `;
  },
);
