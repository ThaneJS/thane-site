import { Link } from 'react-router';
import { useBasket } from '../services/Basket';
import { formatPrice } from '../services/Products';
import { ProductArt } from '../components/ProductArt';
import styles from './Basket.module.css';

export const BasketPage = () => {
  const { count, delivery, lines, setQuantity, subtotal, total } = useBasket();

  return (
    <>
      <title>Your basket at Marl</title>
      <h1>Your basket</h1>
      {count === 0 ? (
        <p>
          It is empty. <Link to="/">See the pieces</Link>
        </p>
      ) : (
        <div className={styles.columns}>
          <ul>
            {lines.map(({ id, product, quantity }) => (
              <li key={id}>
                <ProductArt product={product} />
                <div>
                  <h2>{product.name}</h2>
                  <p>{formatPrice(product.price)} each</p>
                </div>
                <div className={styles.quantity} role="group" aria-label={`Quantity of ${product.name}`}>
                  <button aria-label="One less" onClick={() => setQuantity(id, quantity - 1)}>
                    −
                  </button>
                  <output>{quantity}</output>
                  <button aria-label="One more" onClick={() => setQuantity(id, quantity + 1)}>
                    +
                  </button>
                </div>
                <b>{formatPrice(quantity * product.price)}</b>
                <button aria-label={`Remove ${product.name}`} onClick={() => setQuantity(id, 0)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <dl>
            <dt>
              {count} {count === 1 ? 'piece' : 'pieces'}
            </dt>
            <dd>{formatPrice(subtotal)}</dd>
            <dt>Delivery</dt>
            <dd>{delivery === 0 ? 'Free' : formatPrice(delivery)}</dd>
            <dt className={styles.total}>Total</dt>
            <dd className={styles.total}>{formatPrice(total)}</dd>
          </dl>
        </div>
      )}
    </>
  );
};
