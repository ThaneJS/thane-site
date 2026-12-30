import { defineBuild } from 'thane/build';
import { siteFiles } from './build/files.js';
import { loadSite } from './build/site.js';
import { siteTexts } from './build/texts.js';

/**
 * What Thane's build is given besides the app: the texts of `content/` with their examples, charts and lists put in, the
 * pages that are made from data (error codes, rules, releases, snippets, charts, lessons), and the site's other files.
 */
const site = await loadSite();
const texts = await siteTexts(site);
const files = await siteFiles(site, texts);

if (site.problems.length > 0) throw new Error([...new Set(site.problems)].map((one) => `\n✗ ${one}`).join(''));

export default defineBuild({ texts, files });
