import { Link } from 'react-router';
import type { Product } from '../models/product.model';
import { useBasket } from '../services/basket';
import { formatPrice } from '../services/products';
import { ProductArt } from './product-art';
import styles from './product-card.module.css';

export const ProductCard = ({ product }: { product: Product }) => {
  const { add, quantityOf } = useBasket();
  const quantity = quantityOf(product.id);

  return (
    <div className={styles.card}>
      <Link to={`/products/${product.id}`}>
        <ProductArt product={product} />
        <h2>{product.name}</h2>
      </Link>
      <p>
        {formatPrice(product.price)} <small>{product.size}</small>
      </p>
      <button aria-label={`Add to basket: ${product.name}`} onClick={() => add(product.id)}>
        Add to basket
      </button>
      {quantity > 0 && <span className={styles.held}>{quantity} in basket</span>}
    </div>
  );
};
