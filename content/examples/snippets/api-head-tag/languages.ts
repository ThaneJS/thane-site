import type { HeadTag } from 'thane/router';

/** One `<link rel="alternate">` for each language a page can be read in */
export const languages = (paths: Record<string, string>): HeadTag[] =>
  Object.entries(paths).map(([hreflang, href]) => ({ link: { rel: 'alternate', hreflang, href } }));
