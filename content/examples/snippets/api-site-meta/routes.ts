import { defineComponent, html } from 'thane';
import { defineRoutes, type SiteMeta } from 'thane/router';

/** What every page has, unless its route says otherwise */
const site: SiteMeta = {
  siteUrl: 'https://printworks.example',
  title: 'The printworks',
  titleTemplate: '%s | The printworks',
  description: 'Letterpress printing, by the river.',
  twitter: { site: '@printworks' },
};

const HomePage = defineComponent(
  () => html`<h1>The printworks</h1><p>Letterpress, by the river. <a href="/courses">Courses</a></p>`,
);
const CoursesPage = defineComponent(
  () => html`<h1>Courses</h1><p>A day at the press, twelve at a time. <a href="/">Home</a></p>`,
);
const NotFound = defineComponent(() => html`<p>There is no such page.</p>`);

export default defineRoutes(
  {
    '/': { component: HomePage },
    '/courses': { component: CoursesPage, meta: { title: 'Courses', description: 'Learn to set type in a day.' } },
    'notFound': { component: NotFound, meta: { title: 'Not found', robots: 'noindex' } },
  },
  { meta: site },
);
