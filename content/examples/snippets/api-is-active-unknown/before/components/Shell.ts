import { defineComponent, html } from 'thane';
import { isActive } from 'thane/router';

export const Shell = defineComponent(
  () => html`
    <nav aria-label="Main"><a href="/">Clinic</a> <a href="/vets">Vets</a></nav>
    <router-outlet></router-outlet>
    <p>${isActive('/staff') ? 'Ring twice for a vet.' : 'Take a seat.'}</p>
  `,
);
