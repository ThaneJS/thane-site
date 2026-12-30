import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { products } from './Products';

const KEY = 'marl-basket';
const FREE_DELIVERY = 6000;
const DELIVERY = 450;

/** What an earlier visit left. Storage can be switched off, and what it holds can be anything */
const load = (): Record<string, number> => {
  try {
    return { ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return {};
  }
};

const useBasketState = () => {
  /** How many of each product are in the basket, by the product's id */
  const [quantities, setQuantities] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(quantities));
    } catch {
      // The basket lasts as long as the page
    }
  }, [quantities]);

  const lines = products
    .map((product) => ({ id: product.id, product, quantity: quantities[product.id] ?? 0 }))
    .filter((line) => line.quantity > 0);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.product.price, 0);
  const delivery = subtotal >= FREE_DELIVERY ? 0 : DELIVERY;

  return {
    lines,
    count,
    subtotal,
    delivery,
    total: subtotal + delivery,
    quantityOf: (id: string) => quantities[id] ?? 0,
    setQuantity: (id: string, quantity: number) =>
      setQuantities((current) => ({ ...current, [id]: Math.max(0, quantity) })),
    add: (id: string) => setQuantities((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 })),
  };
};

const BasketContext = createContext<ReturnType<typeof useBasketState> | null>(null);

export const BasketProvider = ({ children }: { children: ReactNode }) => (
  <BasketContext value={useBasketState()}>{children}</BasketContext>
);

export const useBasket = () => {
  const basket = use(BasketContext);
  if (!basket) throw new Error('useBasket() is called outside <BasketProvider>');
  return basket;
};
