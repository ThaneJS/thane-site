import type { SiteData } from '../models/Page.js';

let loading: Promise<SiteData> | undefined;

/** The pages of the docs and the words of the glossary: kept for the visit, and asked for again when it did not arrive */
export const loadSiteData = (): Promise<SiteData> =>
  (loading ??= fetch('/site.json')
    .then((response) => {
      if (!response.ok) throw new Error(`The list of pages could not be loaded: ${response.status}`);
      return response.json() as Promise<SiteData>;
    })
    .catch((error: unknown) => {
      loading = undefined;
      throw error;
    }));
