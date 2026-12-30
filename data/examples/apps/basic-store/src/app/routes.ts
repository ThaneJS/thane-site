import { defineRoutes } from 'thane/router';
import { BasketPage } from './pages/Basket.js';
import { NotFoundPage } from './pages/NotFound.js';
import { ProductPage } from './pages/Product.js';
import { ProductsPage } from './pages/Products.js';

export default defineRoutes({
  '/': { component: ProductsPage, meta: { title: 'Marl, a small pottery shop' } },
  '/products/:id': { component: ProductPage, meta: { title: 'A piece from Marl' } },
  '/basket': { component: BasketPage, meta: { title: 'Your basket at Marl' } },
  'notFound': { component: NotFoundPage, meta: { title: 'Not found' } },
});
