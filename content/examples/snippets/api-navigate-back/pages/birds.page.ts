import { definePage, html, repeat } from 'thane';
import { href, navigateBack } from 'thane/router';

const birds = [
  ...['Avocet', 'Bittern', 'Curlew', 'Dunlin', 'Eider', 'Fulmar', 'Gannet', 'Hobby', 'Kestrel', 'Lapwing'],
  ...['Merlin', 'Nightjar', 'Osprey', 'Puffin', 'Redshank', 'Sanderling', 'Turnstone', 'Whimbrel'],
];

export const BirdsPage = definePage(
  '/',
  () => html`
    <h1>Seen this year</h1>
    <ul>
      ${repeat(birds, (bird) => html`<li><a href=${href('/birds/:name', { name: bird })}>${bird}</a></li>`, {
        key: (bird) => bird,
      })}
    </ul>
  `,
);

export const BirdPage = definePage(
  '/birds/:name',
  ({ route }) => html`
    <button @click=${navigateBack}>Back</button>
    <h1>${route.params.name}</h1>
    <p>Seen from the second hide, at low water.</p>
  `,
);
