import { signal } from 'thane';

export type Units = 'metric' | 'cups';

export const units = signal<Units>('metric');

const CUP: Record<string, number> = { flour: 120, sugar: 200, butter: 227 };

export const amount = (ingredient: string, grams: number): string =>
  units() === 'metric' ? `${grams} g` : `${(grams / CUP[ingredient]!).toFixed(1)} cups`;
