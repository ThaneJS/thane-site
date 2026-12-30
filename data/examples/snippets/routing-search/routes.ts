import { defineRoutes, searchFlag, searchNumber, searchOneOf } from 'thane/router';
import { FerriesPage, FerryPage } from './pages/Ferries.js';
import { NotFound } from './components/Shell.js';

export default defineRoutes({
  '/': {
    component: FerriesPage,
    search: {
      sort: searchOneOf(['leaves', 'price'], 'leaves'),
      cars: searchFlag(),
      most: searchNumber(100),
    },
  },
  '/ferries/:from/:to': { component: FerryPage },
  'notFound': { component: NotFound },
});
