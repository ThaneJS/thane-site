import { definePage, html } from 'thane';

export const BoardPage = definePage(
  '/',
  () => html`
    <h1>Departures</h1>
    <ul>
      <li><a href="/trains/0915">09:15 to Bristol</a></li>
      <li><a href="/trains/0940">09:40 to Oxford, cancelled</a></li>
      <li><a href="/trains/1005">10:05 to Cardiff, no information</a></li>
    </ul>
  `,
);
