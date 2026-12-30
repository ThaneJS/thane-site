import { signal } from 'thane';

const rates = { GBP: 1, EUR: 1.15, SEK: 13.2 };
type Currency = keyof typeof rates;

export const settings = { currency: signal<Currency>('GBP') };

export const money = (pounds: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: settings.currency() }).format(
    pounds * rates[settings.currency()],
  );
