import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';
import { GuestbookPage, SignedPage } from './pages/guestbook.page.js';

const NotFound = defineComponent(() => html`<p>Nothing here. <a href="/">The guestbook</a></p>`);

export default defineRoutes({
  '/': { component: GuestbookPage },
  '/signed': { component: SignedPage },
  'notFound': { component: NotFound },
});
