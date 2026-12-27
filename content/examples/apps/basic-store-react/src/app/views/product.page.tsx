import { Link, useParams } from 'react-router';
import { useBasket } from '../services/basket';
import { formatPrice, products } from '../services/products';
import { ProductArt } from '../ui/product-art';
import styles from './product.page.module.css';

export const ProductPage = () => {
  const { id } = useParams();
  const { add, quantityOf } = useBasket();
  const piece = products.find((one) => one.id === id);

  if (!piece) {
    return (
      <p>
        We have no such piece. <Link to="/">See all of them</Link>
      </p>
    );
  }
  return (
    <article className={styles.piece}>
      <title>A piece from Marl</title>
      <ProductArt product={piece} />
      <div>
        <h1>{piece.name}</h1>
        <p>
          {formatPrice(piece.price)}, {piece.size}
        </p>
        <p>{piece.description}</p>
        <button onClick={() => add(piece.id)}>Add to basket</button>
        {quantityOf(piece.id) > 0 && (
          <p>
            {quantityOf(piece.id)} in <Link to="/basket">your basket</Link>
          </p>
        )}
      </div>
    </article>
  );
};
