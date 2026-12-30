/** What a search engine reads of a page (schema.org): the site, what the page is, and the pages above it */
import { site } from '../../site.config.js';
import type { PageLink } from '../app/models/Page.js';
import type { Page } from './content.js';
import { datasets } from './data.js';
import { thanePackage } from './paths.js';

const absolute = (path: string): string => (path.startsWith('/') ? `${site.url}${path}` : path);
const AUTHOR = { '@type': 'Person', 'name': site.author };

const PROJECT = {
  '@type': 'SoftwareSourceCode',
  '@id': `${site.url}/#thane`,
  'name': 'Thane',
  'alternateName': 'Thane framework',
  'description': 'A TypeScript UI framework whose build refuses reactive mistakes.',
  'codeRepository': site.repository,
  'programmingLanguage': 'TypeScript',
  'license': `${site.repository}/blob/${site.branch}/LICENSE`,
  'version': thanePackage.version,
  'url': `${site.url}/`,
  'image': `${site.url}/brand/thane-logo-512.png`,
  'sameAs': [site.repository, site.npm],
  'author': AUTHOR,
};
const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${site.url}/#website`,
  'name': site.fullName,
  'alternateName': ['Thane', 'Thane framework'],
  'url': `${site.url}/`,
  'inLanguage': site.language,
  'about': { '@id': `${site.url}/#thane` },
};

/** The questions of the FAQ page: its headings, each with the words under it */
const questions = (body: string): object[] =>
  body
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [heading = '', ...rest] = part.split('\n');
      const text = rest
        .join('\n')
        .replace(/^(`{3,})[^]*?^\1|^<.*$/gm, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[`*]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      return {
        '@type': 'Question',
        'name': heading.replace(/\s*\{#.*$/, '').trim(),
        'acceptedAnswer': { '@type': 'Answer', text },
      };
    })
    .filter(({ name }) => name.endsWith('?'));

/** The figures of a benchmark's page, as data that can be loaded */
const datasetOf = ({ path, body }: Page): object | undefined => {
  const named = [...body.matchAll(/\{([a-z][\w-]*)\/[\w.-]+\}/g)].map(([, id]) => id!);
  const dataset = [path.split('/').at(-1)!, ...named].map((id) => datasets.get(id)).find(Boolean);
  if (!dataset) return undefined;
  const file = (encodingFormat: string, ending: string): object => ({
    '@type': 'DataDownload',
    encodingFormat,
    'contentUrl': `${site.url}/data/${dataset.id}.${ending}`,
  });
  return {
    '@type': 'Dataset',
    'name': dataset.title,
    'description': dataset.measured,
    'url': absolute(path),
    'dateModified': dataset.date,
    'isBasedOn': dataset.source,
    'creator': AUTHOR,
    'license': `${site.source}/blob/${site.branch}/LICENSE`,
    'distribution': [file('application/json', 'json'), file('text/csv', 'csv')],
  };
};

interface Facts {
  title: string;
  heading?: string | undefined;
  description: string;
  date?: string | undefined;
  updated: string;
  author?: string | undefined;
  kind: string;
  crumbs: PageLink[];
  image: string;
}

export const structuredData = (page: Page, facts: Facts): object => {
  const { path, body } = page;
  const { title, heading = title, description, date, updated, author, kind, crumbs, image } = facts;
  const graph: (object | undefined)[] = [WEBSITE, PROJECT];
  if (crumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      'itemListElement': [...crumbs, { href: path, title }].map((crumb, at) => ({
        '@type': 'ListItem',
        'position': at + 1,
        'name': crumb.title,
        'item': absolute(crumb.href),
      })),
    });
  }
  const isPost = kind === 'post';
  if (isPost || kind === 'example' || /^\/(docs|errors)\//.test(path)) {
    graph.push({
      '@type': isPost ? 'BlogPosting' : 'TechArticle',
      'headline': heading,
      description,
      'url': absolute(path),
      'mainEntityOfPage': absolute(path),
      ...(date ? { datePublished: date } : {}),
      'dateModified': updated,
      'inLanguage': site.language,
      'isPartOf': { '@id': WEBSITE['@id'] },
      'about': { '@id': PROJECT['@id'] },
      'author': author ? { '@type': 'Person', 'name': author } : AUTHOR,
      image,
    });
  }
  if (path === '/docs/project/faq') graph.push({ '@type': 'FAQPage', 'mainEntity': questions(body) });
  if (kind === 'benchmark') graph.push(datasetOf(page));
  return { '@context': 'https://schema.org', '@graph': graph.filter(Boolean) };
};
