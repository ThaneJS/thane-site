import type { Product } from '../models/product.model';
import styles from './product-art.module.css';

/** The product's picture: a silhouette of clay, dipped in its glaze */
export const ProductArt = ({ product: { id, name, art } }: { product: Product }) => (
  <div className={styles.art}>
    <svg viewBox="0 0 200 200" role="img" aria-label={name}>
      <clipPath id={`piece-${id}`}>
        <path d={art.body} />
      </clipPath>
      <ellipse className={styles.shadow} cx="100" cy="169" rx="64" ry="7" />
      <path className={styles.stem} d={art.stem} />
      <path className={styles.handle} d={art.handle} stroke={art.glaze} />
      <g clipPath={`url(#piece-${id})`}>
        <rect width="200" height="200" fill="#d9c3a9" />
        <path fill={art.glaze} d={`M0 0H200V${art.dip}q-25 12-50 2t-50 0t-50 2t-50-4Z`} />
        <rect className={styles.shadow} x="124" width="76" height="200" />
      </g>
      {art.rim && (
        <ellipse className={styles.rim} cx="100" cy={art.rim.y} rx={art.rim.rx} ry={art.rim.ry} fill={art.glaze} />
      )}
    </svg>
  </div>
);
