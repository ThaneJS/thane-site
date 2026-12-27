import { defineComponent, html } from 'thane';
import { defineRoutes, type RouteMeta } from 'thane/router';

const VisitPage = defineComponent(
  () => html`<h1>Visit the lighthouse</h1><p>Open until dusk. <a href="/keepers">For the keepers</a></p>`,
);
const KeepersPage = defineComponent(
  () => html`<h1>For the keepers</h1><p>Oil is in the shed. <a href="/">Visit</a></p>`,
);
const NotFound = defineComponent(() => html`<p>There is no such page.</p>`);

const visit = {
  title: 'Visit the lighthouse',
  description: 'Two hundred steps, and a view of three counties.',
  image: '/lighthouse.jpg',
  jsonLd: { '@context': 'https://schema.org', '@type': 'TouristAttraction', 'name': 'The lighthouse' },
} satisfies RouteMeta;

export default defineRoutes({
  '/': { component: VisitPage, meta: visit },
  '/keepers': { component: KeepersPage, meta: { title: 'For the keepers', robots: 'noindex' } },
  'notFound': { component: NotFound },
});
