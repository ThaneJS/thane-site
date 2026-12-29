import { computed } from 'thane';

export type Country = { code: string; name: string; days: number };

/** Stands in for a request */
const loadCountries = (): Promise<Country[]> =>
  new Promise((resolve) => {
    console.log('Asked the server for the countries');
    const countries = [
      { code: 'NL', name: 'Netherlands', days: 1 },
      { code: 'PT', name: 'Portugal', days: 4 },
      { code: 'JP', name: 'Japan', days: 9 },
    ];
    setTimeout(() => resolve(countries), 600);
  });

export const countries = computed(async () => loadCountries());
