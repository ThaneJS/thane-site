import { defineComponent, html } from 'thane';
import { defineRoutes } from 'thane/router';
import { TeaPage } from './pages/Tea.js';

const TeasPage = defineComponent(
  () => html`
    <h1>Teas</h1>
    <p><a href="/teas/assam">Assam</a> <a href="/teas/sencha">Sencha</a></p>
  `,
);
const NotFound = defineComponent(() => html`<p>There is no page here. <a href="/">All teas</a></p>`);

export default defineRoutes(
  {
    '/': { component: TeasPage, meta: { title: 'Teas' } },
    '/teas/:id': { component: TeaPage },
    'notFound': { component: NotFound, meta: { title: 'Not found' } },
  },
  {
    meta: {
      siteUrl: 'https://teas.example',
      title: 'Harbour Teas',
      titleTemplate: '%s | Harbour Teas',
      description: 'Loose leaf tea, packed on the day it is sent.',
      image: { url: '/previews/shop.png', alt: 'A shelf of tea tins', width: 1200, height: 630 },
    },
  },
);
