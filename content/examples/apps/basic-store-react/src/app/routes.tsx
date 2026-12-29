import { createBrowserRouter } from 'react-router';
import { Shell } from './components/Shell';
import { BasketPage } from './pages/Basket';
import { NotFoundPage } from './pages/NotFound';
import { ProductPage } from './pages/Product';
import { ProductsPage } from './pages/Products';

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
