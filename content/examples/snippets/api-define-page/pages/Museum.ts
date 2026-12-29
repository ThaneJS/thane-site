import { definePage, html, repeat } from 'thane';
import { href } from 'thane/router';

const rooms = ['Bronze', 'Clocks', 'Maps'];

export const FloorPlan = definePage(
  '/',
  () => html`
    <h1>Floor plan</h1>
    <ul>
      ${repeat(rooms, (room) => html`<li><a href=${href('/rooms/:room', { room })}>${room}</a></li>`, {
        key: (room) => room,
      })}
    </ul>
  `,
);

export const RoomPage = definePage(
  '/rooms/:room',
  ({ route }) => html`
    <h1>The ${route.params.room} room</h1>
    <p>Its address is <code>${route.path}</code>, and its pattern is <code>${route.pattern}</code>.</p>
    <p><a href="/">Back to the floor plan</a></p>
  `,
);
