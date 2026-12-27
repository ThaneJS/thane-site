import { defineRoutes } from 'thane/router';
import { NotFound, RoomPage, RoomsPage } from './rooms.pages.js';

export default defineRoutes({
  '/': { component: RoomsPage },
  '/rooms/:id': { component: RoomPage },
  'notFound': { component: NotFound },
});
