import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router';
import { useBasket } from '../services/Basket';
import styles from './Shell.module.css';

export const Shell = () => {
  const { count } = useBasket();

  return (
    <div className={styles.shell}>
      <header>
        <Link className={styles.brand} to="/">
          Marl
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Shop
          </NavLink>
          <NavLink to="/basket">Basket {count > 0 && <b className={styles.count}>{count}</b>}</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>Marl is an example shop. Nothing in it is for sale.</footer>
      <ScrollRestoration />
    </div>
  );
};
