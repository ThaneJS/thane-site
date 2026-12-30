import { defineComponent, html } from 'thane';
import { defineRoutes, metaName } from 'thane/router';

const minutes = 12;
const Story = defineComponent(() => html`<h1>The last tram</h1><p>A story of ${minutes} minutes.</p>`);
const NotFound = defineComponent(() => html`<p>That story is not told here.</p>`);

export default defineRoutes(
  {
    '/': { component: Story, meta: { title: 'The last tram', readingTime: String(minutes) } },
    'notFound': { component: NotFound },
  },
  { customMeta: { readingTime: metaName('reading-time') } },
);
