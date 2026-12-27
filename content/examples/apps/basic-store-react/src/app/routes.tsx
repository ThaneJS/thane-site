import { createBrowserRouter } from 'react-router';
import { Shell } from './ui/shell';
import { BasketPage } from './views/basket.page';
import { NotFoundPage } from './views/not-found.page';
import { ProductPage } from './views/product.page';
import { ProductsPage } from './views/products.page';

export const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: '/', element: <ProductsPage /> },
      { path: '/products/:id', element: <ProductPage /> },
      { path: '/basket', element: <BasketPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
