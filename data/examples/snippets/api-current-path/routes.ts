import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';

const Gate = defineComponent(() => html`<h1>Welcome</h1><p><a href="/trees">Trees</a></p>`);
const Trees = defineComponent(
  () => html`<h1>Trees</h1><p><a href="/trees/apple">Apple trees</a>, or back to <a href="/">the gate</a></p>`,
);
const Apple = defineComponent(
  () => html`<h1>Apple trees</h1><p>Bare rooted, from November. <a href="/trees">All trees</a></p>`,
);
const NotFound = defineComponent(() => html`<p>Nothing grows here.</p>`);

export default defineRoutes({
  '/': { component: Gate },
  '/trees': { component: Trees },
  '/trees/apple': { component: Apple },
  'notFound': { component: NotFound },
});
