import { defineComponent, definePage, html, repeat } from 'thane';
import { href, setMeta } from 'thane/router';

const tastings = [
  { id: 'spring', name: 'Spring picking', start: '2027-04-10T18:00+02:00', place: 'Harbour Teas', price: 120 },
  { id: 'smoke', name: 'Smoked teas', start: '2027-05-08T18:00+02:00', place: 'Harbour Teas', price: 150 },
];

/** Shows what the router has written into the head */
const HeadData = defineComponent(() => {
  const script = document.head.querySelector('script[type="application/ld+json"]');
  return html`<pre>${JSON.stringify(JSON.parse(script?.textContent ?? 'null'), null, 2)}</pre>`;
});

export const TastingsPage = defineComponent(
  () => html`
    <h1>Tastings</h1>
    <ul>
      ${repeat(tastings, (one) => html`<li><a href=${href('/tastings/:id', { id: one.id })}>${one.name}</a></li>`, {
        key: 'id',
      })}
    </ul>
    ${HeadData()}
  `,
);

export const TastingPage = definePage(
  '/tastings/:id',
  async ({ params }) => tastings.find(({ id }) => id === params.id) ?? null,
  ({ data }) => {
    setMeta({
      title: data.name,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Event',
        'name': data.name,
        'startDate': data.start,
        'location': { '@type': 'Place', 'name': data.place, 'address': '12 Harbour Road, Kalk Bay' },
        'offers': { '@type': 'Offer', 'price': data.price, 'priceCurrency': 'ZAR' },
      },
    });
    return html`
      <h1>${data.name}</h1>
      <p
        >${new Date(data.start).toLocaleDateString('en-GB', { dateStyle: 'full' })}, R ${data.price}.
        <a href="/">All tastings</a></p
      >
      ${HeadData()}
    `;
  },
);

export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
