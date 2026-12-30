import { defineRoutes, searchOneOf } from 'thane/router';
import { NotFound, RoomPage, RoomsPage } from './pages/Rooms.js';

export default defineRoutes({
  '/': { component: RoomsPage },
  '/rooms/:id': { component: RoomPage, search: { view: searchOneOf(['day', 'week'], 'day') } },
  'notFound': { component: NotFound },
});
