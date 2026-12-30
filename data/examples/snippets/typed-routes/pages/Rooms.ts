import { defineComponent, definePage, html, repeat, type RoutePaths } from 'thane';
import { href, navigate } from 'thane/router';

type Place = { label: string; path: RoutePaths };

// A path that no route has is a type error in this list
const places: Place[] = [
  { label: 'Attic, by the day', path: href('/rooms/:id', { id: 'attic', view: 'day' }) },
  { label: 'Attic, by the week', path: '/rooms/attic?view=week' },
  { label: 'All rooms', path: '/' },
];

export const RoomsPage = defineComponent(
  () => html`
    <h1>Rooms</h1>
    <p><a href=${href('/rooms/:id', { id: 'harbour' })}>Harbour room</a></p>
    <button @click=${navigate('/rooms/:id', { id: 'attic', view: 'week' })}>The attic, this week</button>
  `,
);

export const RoomPage = definePage(
  '/rooms/:id',
  // params.id is a string and search.view is 'day' or 'week', both from the route table
  ({ route }) => html`
    <h1>${route.params.id}, by the ${route.search.view}</h1>
    <ul>
      ${repeat(places, (place) => html`<li><a href=${place.path}>${place.label}</a></li>`, { key: 'label' })}
    </ul>
  `,
);

export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
