import { computed, definePage, html, signal, type LoadedPageContext } from 'thane';
import { loadBoat, type Boat } from '../services/Boats.js';

/** What a day on the boat costs, and the state of the form that asks for it */
const hireOf = ({ data, route }: LoadedPageContext<'/boats/:id', Boat | null>) => {
  const people = signal('2');
  const price = computed(() => data.perDay + Number(people()) * 12);
  return { people, price, reference: `${route.params.id}-${data.seats}` };
};

export const BoatPage = definePage(
  '/boats/:id',
  ({ params }, signal) => loadBoat(params.id, signal),
  (page) => {
    const hire = hireOf(page);

    return html`
      <h1>${page.data.name}</h1>
      <label for="people">People, ${page.data.seats} at most</label>
      <input id="people" type="number" min="1" max=${page.data.seats} bind:value=${hire.people} />
      <p>£${hire.price()} a day, reference ${hire.reference}</p>
      <p><a href="/boats/${page.route.params.id === 'wren' ? 'heron' : 'wren'}">The other boat</a></p>
    `;
  },
);
