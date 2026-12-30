import { savedSignal } from '../services/SavedSignal.js';

const isStrings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((one) => typeof one === 'string');

export const packing = savedSignal('packing-list', ['Passport', 'Tea'], isStrings);
export const pack = (thing: string) => packing([...packing(), thing]);
export const unpack = (thing: string) => packing(packing().filter((one) => one !== thing));
