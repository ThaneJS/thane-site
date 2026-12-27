import { defineComponent, definePage, html } from 'thane';
import { href } from 'thane/router';

export const RoomsPage = defineComponent(() => html`<p><a href=${href('/rooms/:id', { name: 'attic' })}>Attic</a></p>`);

export const RoomPage = definePage('/rooms/:id', ({ route }) => html`<h1>${route.params.id}</h1>`);
export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);
