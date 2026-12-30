import { defineRoutes } from 'thane/router';
import { NotFound, RoomPage, RoomsPage } from './pages/Rooms.js';

export default defineRoutes({
  '/': { component: RoomsPage },
  '/rooms/:id': { component: RoomPage },
  'notFound': { component: NotFound },
});
