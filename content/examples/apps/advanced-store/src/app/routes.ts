import {
  defineRoutes,
  linkTag,
  metaName,
  metaProperty,
  searchFlag,
  searchNumber,
  searchOneOf,
  searchString,
} from 'thane/router';
import { basket } from './services/basket.store.js';
import { SORTS } from './services/products.store.js';
import { CATEGORIES } from './models/product.model.js';

export default defineRoutes(
  {
    // Each page is a file of its own, which the browser gets when its route is first visited
    // covers: Routing: lazy-loaded pages [defineRoutes]
    // covers: Delivery: code splitting, a file for each page [defineRoutes]
    '/': {
      component: () => import('./views/products.page.js').then((m) => m.ProductsPage),
      // covers: Search and filters: held in the URL, and typed [searchString, searchOneOf, searchNumber, searchFlag]
      search: {
        q: searchString(),
        category: searchOneOf(Object.keys(CATEGORIES)),
        sort: searchOneOf(Object.keys(SORTS)),
        max: searchNumber(),
        stock: searchFlag(),
        numbered: searchFlag(),
      },
    },
    '/products/:id': { component: () => import('./views/product.page.js').then((m) => m.ProductPage) },
    '/basket': {
      component: () => import('./views/basket.page.js').then((m) => m.BasketPage),
      meta: { title: 'Basket', robots: 'noindex' },
    },
    '/checkout': {
      component: () => import('./views/checkout.page.js').then((m) => m.CheckoutPage),
      meta: { title: 'Checkout', robots: 'noindex' },
      // There is nothing to check out in an empty basket. load() waits for the basket, or fails with it, and the
      // error route shows then
      // covers: Routing: a guard on the checkout [defineRoutes]
      canEnter: async () => (await basket.load()).length > 0 || '/basket',
    },
    '/orders/:number': {
      component: () => import('./views/order.page.js').then((m) => m.OrderPage),
      meta: (route) => ({ title: `Order ${route.params['number']}`, robots: 'noindex' }),
    },
    '/cart': { redirectTo: '/basket' },
    'notFound': {
      component: () => import('./views/not-found.page.js').then((m) => m.NotFoundPage),
      meta: { title: 'Not found', robots: 'noindex' },
    },
    'error': {
      component: () => import('./views/error.page.js').then((m) => m.ErrorPage),
      meta: { title: 'Something went wrong', robots: 'noindex' },
    },
    'loading': { color: 'var(--accent-text)' },
  },
  {
    // covers: Head data: a title, a description and a preview image for each page [defineRoutes]
    meta: {
      siteUrl: 'https://marl.example',
      title: 'Marl, a small pottery shop',
      titleTemplate: '%s | Marl',
      description: 'Twelve pieces of stoneware for the table, thrown and glazed by hand.',
      image: { url: '/previews/shop.png', alt: 'Four pieces of stoneware from Marl', width: 1200, height: 630 },
      siteName: 'Marl',
      locale: 'en_GB',
      finder: '/opensearch.xml',
    },
    // The shop's own head fields, which setMeta() takes like the built-in ones
    // covers: Head data: tags of the shop's own [metaName, metaProperty, linkTag]
    customMeta: {
      colour: metaName('theme-color'),
      amount: metaProperty('product:price:amount'),
      currency: metaProperty('product:price:currency'),
      finder: linkTag('search', { type: 'application/opensearchdescription+xml', title: 'Marl' }),
    },
  },
);
