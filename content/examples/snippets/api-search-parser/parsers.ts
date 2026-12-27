import type { SearchParser } from 'thane/router';

/** `?with=dog,pushchair`: the words between the commas, and none when the parameter is missing */
export const searchList = ((raw): string[] => raw?.split(',').filter(Boolean) ?? []) satisfies SearchParser<string[]>;

/** `?day=2027-05-01`: the day as it is written, or the first tour of the year when it is no day of the calendar */
export const searchDay = ((raw): string =>
  raw !== undefined && !Number.isNaN(Date.parse(raw)) ? raw : '2027-04-03') satisfies SearchParser<string>;
