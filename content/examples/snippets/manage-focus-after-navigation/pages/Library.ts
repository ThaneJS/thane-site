import { defineComponent, html } from 'thane';
import { PageHeading } from '../components/PageHeading.js';

export const Shell = defineComponent(
  () => html`
    <nav aria-label="Main"><a href="/">Catalogue</a> <a href="/loans">Loans</a> <a href="/hours">Hours</a></nav>
    <router-outlet></router-outlet>
  `,
);

export const CataloguePage = defineComponent(
  () => html`${PageHeading({ text: 'Catalogue' })}<p>Follow a link with the Enter key, then press Tab.</p>`,
);
export const LoansPage = defineComponent(
  () => html`${PageHeading({ text: 'Your loans' })}<p>Middlemarch, <a href="/hours">return it by Friday</a>.</p>`,
);
export const HoursPage = defineComponent(
  () => html`${PageHeading({ text: 'Opening hours' })}<p>Nine to five, and <a href="/loans">see your loans</a>.</p>`,
);
export const NotFound = defineComponent(() => html`${PageHeading({ text: 'There is no page here' })}`);
