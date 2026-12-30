import { definePage, html } from 'thane';
import { href } from 'thane/router';

export const ToursPage = definePage('/tours', ({ route }) => {
  const { day, with: company } = route.search;
  const date = new Date(day).toLocaleDateString('en-GB', { dateStyle: 'full' });

  return html`
    <h1>Cave tours, ${date}</h1>
    <p>You bring: ${company.length > 0 ? company.join(' and ') : 'nobody'}.</p>
    <ul>
      <li><a href=${href('/tours', { day, with: ['dog', 'pushchair'] })}>With a dog and a pushchair</a></li>
      <li><a href="/tours?day=someday">On a day that is none</a></li>
    </ul>
  `;
});
