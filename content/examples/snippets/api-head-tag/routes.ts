import { defineRoutes } from 'thane/router';
import { languages } from './languages.js';
import { NotFound, TimesPage, WeatherPage } from './pages/ferry.page.js';

export default defineRoutes(
  {
    '/': {
      component: TimesPage,
      meta: { title: 'Times', languages: { en: '/', cy: '/cy/amserau', ga: '/ga/amanna' } },
    },
    '/weather': { component: WeatherPage, meta: { title: 'Weather' } },
    'notFound': { component: NotFound },
  },
  { customMeta: { languages } },
);
