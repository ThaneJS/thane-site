import { products } from '../services/Products';
import { ProductCard } from '../components/ProductCard';
import styles from './Products.module.css';

export const ProductsPage = () => (
  <div className={styles.page}>
    <title>Marl, a small pottery shop</title>
    <h1>Stoneware for the table</h1>
    <p>{products.length} pieces, thrown and glazed by hand. Delivery is free from £60.</p>
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  </div>
);
