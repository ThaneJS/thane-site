import { defineRoutes } from 'thane/router';
import { CataloguePage, HoursPage, LoansPage, NotFound } from './library.pages.js';

export default defineRoutes({
  '/': { component: CataloguePage, meta: { title: 'Catalogue' } },
  '/loans': { component: LoansPage, meta: { title: 'Your loans' } },
  '/hours': { component: HoursPage, meta: { title: 'Opening hours' } },
  'notFound': { component: NotFound, meta: { title: 'Not found' } },
});
