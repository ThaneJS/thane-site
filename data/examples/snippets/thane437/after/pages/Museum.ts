import { definePage, html } from 'thane';

export const MuseumPage = definePage(
  '/',
  () => html`
    <h1>Museum of maps</h1>
    <p>Four hundred years of coastlines, drawn by people who had not seen them.</p>
  `,
);

export const HoursPage = definePage(
  '/hours',
  () => html`
    <h1>Opening hours</h1>
    <p>Tuesday to Sunday, 10:00 to 17:00.</p>
  `,
);
