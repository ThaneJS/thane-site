import { signal } from 'thane';
import { setMeta } from 'thane/router';
import type { NavSection, PageData } from '../models/page.model.js';

/** The build has the page open, to write what it shows into its file: everything is shown at once */
export const building = document.querySelector('meta[name="building"]') !== null;

export interface LoadedPage {
  data: PageData;
  /** The article, as the build made it from its Markdown */
  article: HTMLElement;
  navigation: NavSection[];
}

interface KeptPage extends LoadedPage {
  /** The article that came with the document, until it is on the app's own page */
  live: HTMLElement | undefined;
}

const pages = new Map<string, Promise<KeptPage | null>>();
let navigation: Promise<NavSection[]> | undefined;

const fetchNavigation = async (): Promise<NavSection[]> => {
  const response = await fetch('/_content/nav.json');
  if (!response.ok) throw new Error(`The list of pages could not be loaded: ${response.status}`);
  return (await response.json()) as NavSection[];
};
/** Kept for the visit. One that did not arrive is asked for again at the next page */
const loadNavigation = (): Promise<NavSection[]> =>
  (navigation ??= fetchNavigation().catch((error: unknown) => {
    navigation = undefined;
    throw error;
  }));

const plainPath = (path: string): string => path.replace(/\/+$/, '') || '/';

const fetchArticle = async (path: string, signal: AbortSignal): Promise<HTMLElement | null> => {
  const response = await fetch(`/_content${path === '/' ? '/index' : path}.html`, { signal });
  // A static host may answer a file it does not have with the site's fallback page, which holds no article
  if (!response.ok) return null;
  const parsed = new DOMParser().parseFromString(await response.text(), 'text/html');
  return parsed.querySelector<HTMLElement>('article[data-page]');
};

/**
 * A page of the site: from the document when it came with it, as each address is a file with its whole text, and from
 * its fragment when the visitor follows a link.
 */
const read = async (path: string, signal: AbortSignal): Promise<KeptPage | null> => {
  const found = document.querySelector<HTMLElement>(`article[data-page="${CSS.escape(path)}"]`);
  const [article, sections] = await Promise.all([found ?? fetchArticle(path, signal), loadNavigation()]);
  if (!article) return null;
  return {
    data: JSON.parse(article.dataset['about']!) as PageData,
    article: found ? (found.cloneNode(true) as HTMLElement) : article,
    navigation: sections,
    live: found ?? undefined,
  };
};

export const loadPage = async (path: string, signal: AbortSignal): Promise<LoadedPage | null> => {
  const plain = plainPath(path);
  let page = pages.get(plain);
  if (!page) {
    page = read(plain, signal);
    pages.set(plain, page);
    // An address without a page, and a visit that was broken off, are asked for again the next time
    page.then(
      (loaded) => loaded ?? pages.delete(plain),
      () => pages.delete(plain),
    );
  }
  const kept = await page;
  if (!kept) return null;
  // The parts of an article change it when they start, so each visit has a copy of its own
  const article = kept.live ?? (kept.article.cloneNode(true) as HTMLElement);
  kept.live = undefined;
  return { ...kept, article };
};

/** The page of text that shows, for the parts of the site around it */
export const shownPage = signal<PageData | null>(null);

/** The head of a page that a visitor came to by a link. A page's file has its own. */
export const showHead = (page: PageData): void => {
  const { title, description, canonical, image, kind } = page;
  shownPage(page);
  setMeta({
    title,
    description,
    canonical,
    image: image ? { url: image, width: 1200, height: 630, alt: `${title}, Thane framework` } : undefined,
    type: kind === 'page' ? 'website' : 'article',
  });
};
