import { defineComponent, html, mount } from 'thane';
import { defineRoutes } from 'thane/router';
import { InboxPage } from './pages/inbox.page.js';

const NotFound = defineComponent(() => html`<p>There is no such page.</p>`);

mount(defineRoutes({ '/': { component: InboxPage }, 'notFound': { component: NotFound } }));
