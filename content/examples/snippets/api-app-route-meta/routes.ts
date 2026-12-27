import { defineComponent, html } from 'thane';
import { defineRoutes, metaName } from 'thane/router';

const NotFound = defineComponent(() => html`<p>That talk was cancelled.</p>`);

export default defineRoutes(
  {
    '/': { redirectTo: '/talks/eels' },
    '/talks/:id': { component: () => import('./pages/talk.page.js').then((m) => m.TalkPage) },
    '/talks/:id/slides': { component: () => import('./pages/talk.page.js').then((m) => m.SlidesPage) },
    'notFound': { component: NotFound },
  },
  { customMeta: { speaker: metaName('speaker') } },
);
