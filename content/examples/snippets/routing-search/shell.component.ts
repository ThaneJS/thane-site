import { defineComponent, html } from 'thane';
import { href } from 'thane/router';

export const Shell = defineComponent(
  () => html`
    <nav aria-label="Lists">
      <a href="/">All</a> · <a href=${href('/', { sort: 'price' })}>By price</a> ·
      <a href=${href('/', { cars: true, most: 40 })}>With a car, 40 € at most</a> ·
      <a href="/?sort=colour">A bad link</a>
    </nav>
    <router-outlet></router-outlet>
  `,
);

export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
