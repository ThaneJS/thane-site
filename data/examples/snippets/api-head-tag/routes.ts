import { defineRoutes } from 'thane/router';
import { languages } from './services/Languages.js';
import { NotFound, TimesPage, WeatherPage } from './pages/Ferry.js';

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
