import { definePage, html, type PageContext } from 'thane';

type ShelfRoute = PageContext<'/shelves/:shelf'>['route'] | PageContext<'/shelves/:shelf/books/:book'>['route'];

/** Where in the building a shelf is: its first letter is the floor */
const placeOf = (route: ShelfRoute): string =>
  `${route.params.shelf.startsWith('A') ? 'Ground floor' : 'First floor'}, shelf ${route.params.shelf}`;

export const ShelfPage = definePage(
  '/shelves/:shelf',
  ({ route }) => html`
    <h1>${placeOf(route)}</h1>
    <ul>
      <li><a href="/shelves/${route.params.shelf}/books/1">The first book of the shelf</a></li>
      <li><a href="/shelves/${route.params.shelf === 'A3' ? 'B7' : 'A3'}">Another shelf</a></li>
    </ul>
  `,
);

export const BookPage = definePage(
  '/shelves/:shelf/books/:book',
  ({ route }) => html`
    <h1>Book ${route.params.book}</h1>
    <p>${placeOf(route)}. <a href="/shelves/${route.params.shelf}">The shelf</a></p>
  `,
);
