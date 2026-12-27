import { action, signal } from 'thane';
import { send } from '../backend/request.js';
import type { Delivery, Details, Order } from '../models/basket.model.js';
import { basket } from './basket.store.js';
import { details } from './preferences.store.js';

/** The number of the order that was placed last: the address of its page */
export const placed = signal('');

// covers: Saving: pending and failed states of a save [action]
export const placeOrder = action(async (order: { details: Details; delivery: Delivery; message: string }) => {
  const { number } = await send<Order>('POST', '/orders', order);
  placed(number);
  details(order.details);
  // The server emptied the basket when it took the order
  basket.reload();
});
