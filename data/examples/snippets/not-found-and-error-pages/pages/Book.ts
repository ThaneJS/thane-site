import { definePage, html } from 'thane';
import { setMeta } from 'thane/router';
import { loadBook } from '../services/Api.js';

export const BookPage = definePage(
  '/books/:id',
  // null shows the notFound page, and what it throws is given to the error page
  ({ params }) => loadBook(params.id),
  ({ data }) => {
    setMeta({ title: data.title });
    return html`
      <h1>${data.title}</h1>
      <p>${data.author}, shelf ${data.shelf}</p>
    `;
  },
);
