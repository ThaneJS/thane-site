import { action, computed, signal } from 'thane';
import { sendPayment } from '../services/Api.js';

const CENTS_AN_HOUR = 180;

export const hours = signal(1);
export const paidUntil = signal('');
/** The third hour and each one after it cost half */
export const cents = computed(
  () => Math.min(hours(), 2) * CENTS_AN_HOUR + Math.max(hours() - 2, 0) * (CENTS_AN_HOUR / 2),
);

export const pay = action(async () => {
  paidUntil(await sendPayment(hours(), cents()));
});
