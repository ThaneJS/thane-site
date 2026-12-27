/**
 * The mock server: what a request is answered with. It runs in the page, over a JSON file, so the shop needs no
 * server and no service worker. Its database, the basket and the orders, is the device's storage.
 */
import { deliveryPrice, subtotalOf, withQuantity, type BasketLine, type Order } from '../models/basket.model.js';
import { withSale, type Product } from '../models/product.model.js';
import { read, write } from '../services/storage.js';
import data from './products.json';

export const BASKET_KEY = 'marl-store-basket';
const ORDERS_KEY = 'marl-store-orders';

const shop: Product[] = data;
let stockroom: Product[] | undefined;
/** The 10,000 numbered pieces: each of the shop's, many times over. They are made when they are first asked for */
const numbered = (): Product[] =>
  (stockroom ??= Array.from({ length: 10_000 }, (_, index) => {
    const { was, ...piece } = shop[index % shop.length]!;
    const number = index + 1;
    return {
      ...piece,
      id: `${piece.id}-${number}`,
      name: `${piece.name} no. ${number}`,
      price: piece.price + ((number * 37) % 11) * 100,
      stock: (number * 7) % 23,
    };
  }));

// Where storage is switched off, the database is this variable, and lasts as long as the page
let lines = read<BasketLine[]>(BASKET_KEY, []);
let orders = read<Order[]>(ORDERS_KEY, []);
const basket = (): BasketLine[] => (lines = read(BASKET_KEY, lines));

const collator = new Intl.Collator('en-GB', { numeric: true });
const ORDER: Record<string, (a: Product, b: Product) => number> = {
  name: (a, b) => collator.compare(a.name, b.name),
  cheapest: (a, b) => a.price - b.price,
  dearest: (a, b) => b.price - a.price,
};

const search = (asked: URLSearchParams): Product[] => {
  const words = (asked.get('q') ?? '').toLowerCase();
  const category = asked.get('category') ?? 'all';
  const max = Number(asked.get('max') ?? Infinity) * 100;
  const found = (asked.has('numbered') ? numbered() : shop).filter(
    (product) =>
      product.name.toLowerCase().includes(words) &&
      (category === 'all' || product.category === category) &&
      product.price <= max &&
      (!asked.has('stock') || product.stock > 0),
  );
  const order = ORDER[asked.get('sort') ?? ''];
  return order ? found.sort(order) : found;
};

const refuse = (status: number, message: string): Response => new Response(message, { status });

export const answer = (path: string, { method = 'GET', body }: RequestInit): Response => {
  const { pathname, searchParams } = new URL(path, 'https://marl.example');
  const [, table = '', id = ''] = pathname.split('/').map(decodeURIComponent);
  const sent = typeof body === 'string' ? JSON.parse(body) : {};
  const same = (one: Product): boolean => one.id === id;
  const find = (): Product | undefined => shop.find(same) ?? numbered().find(same);

  switch (`${method} ${table}${id && '/:id'}`) {
    case 'GET products':
      return Response.json(search(searchParams));
    case 'GET products/:id': {
      const product = find();
      return product ? Response.json(product) : refuse(404, 'There is no such piece');
    }
    case 'PUT sale':
      stockroom = withSale(numbered(), sent.on);
      return Response.json(null);
    case 'GET basket':
      return Response.json(basket());
    case 'PUT basket/:id': {
      const product = find();
      if (!product) return refuse(404, 'There is no such piece');
      if (sent.quantity > product.stock) return refuse(409, `Only ${product.stock} are left`);
      write(BASKET_KEY, (lines = withQuantity(basket(), product, sent.quantity)));
      return Response.json(null);
    }
    case 'DELETE basket':
      write(BASKET_KEY, (lines = []));
      return Response.json(null);
    case 'POST orders': {
      const bought = basket();
      if (bought.length === 0) return refuse(409, 'The basket is empty');
      const subtotal = subtotalOf(bought);
      const total = subtotal + deliveryPrice(sent.delivery, subtotal);
      const order: Order = { ...sent, number: `M${1001 + orders.length}`, lines: bought, total };
      write(ORDERS_KEY, (orders = [...read(ORDERS_KEY, orders), order]));
      write(BASKET_KEY, (lines = []));
      return Response.json(order);
    }
    case 'GET orders/:id': {
      const order = read(ORDERS_KEY, orders).find((one) => one.number === id);
      return order ? Response.json(order) : refuse(404, 'There is no such order');
    }
    default:
      return refuse(404, 'There is nothing here');
  }
};
