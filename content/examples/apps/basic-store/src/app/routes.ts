import { defineRoutes } from 'thane/router';
import { BasketPage } from './views/basket.page.js';
import { NotFoundPage } from './views/not-found.page.js';
import { ProductPage } from './views/product.page.js';
import { ProductsPage } from './views/products.page.js';

export default defineRoutes({
  '/': { component: ProductsPage, meta: { title: 'Marl, a small pottery shop' } },
  '/products/:id': { component: ProductPage, meta: { title: 'A piece from Marl' } },
  '/basket': { component: BasketPage, meta: { title: 'Your basket at Marl' } },
  'notFound': { component: NotFoundPage, meta: { title: 'Not found' } },
});
