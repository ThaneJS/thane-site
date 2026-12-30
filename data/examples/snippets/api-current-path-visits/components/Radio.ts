import { defineComponent, html } from 'thane';
import { views } from '../stores/Views.js';

export const Radio = defineComponent(
  () => html`
    <nav aria-label="Main"><a href="/">On air</a>, <a href="/schedule">schedule</a></nav>
    <p>Counted so far: <code>${views().join(' ')}</code></p>
    <router-outlet></router-outlet>
  `,
);
