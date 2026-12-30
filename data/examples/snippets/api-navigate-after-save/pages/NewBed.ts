import { definePage, html, signal, when } from 'thane';
import { navigate } from 'thane/router';
import { addBed, bedNamed } from '../stores/Beds.js';

export const NewBedPage = definePage('/', () => {
  const name = signal('Runner beans');
  const save = async () => {
    if (await addBed(name())) navigate('/beds/:name', { name: name() });
  };

  return html`
    <h1>A new bed</h1>
    <form @submit.prevent=${save}>
      <p><label for="name">What grows in it</label> <input id="name" bind:value=${name} /></p>
      <button disabled=${addBed.pending()}>${addBed.pending() ? 'Saving' : 'Save'}</button>
    </form>
    ${when(addBed.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `;
});

export const BedPage = definePage(
  '/beds/:name',
  ({ params }) => bedNamed(params.name),
  ({ data }) => html`
    <h1>${data.name}</h1>
    <p>Dug ${data.dug}. <a href="/">Another bed</a></p>
  `,
);
