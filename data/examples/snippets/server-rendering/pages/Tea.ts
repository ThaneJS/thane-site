import { definePage, html } from 'thane';
import { setMeta } from 'thane/router';
import { loadTea } from '../services/Teas.js';

export const TeaPage = definePage(
  '/teas/:id',
  ({ params }, signal) => loadTea(params.id, signal),
  ({ data }) => {
    setMeta({ title: data.name, description: data.summary });
    return html`
      <h1>${data.name}</h1>
      <p>${data.summary} <a href="/">All teas</a></p>
    `;
  },
);
