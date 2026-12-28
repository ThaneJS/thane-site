/** What each page's file says of itself before a script runs: its title, its preview card, its structured data */
import { site } from '../../../site.config.js';
import type { PageData } from '../../../src/app/models/page.model.js';
import { datasets } from '../data.js';
import { escapeHtml, thanePackage } from '../paths.js';
import type { BuiltPage } from '../site.js';

export interface SocialImage {
  path: string;
  alt: string;
}

const tag = (name: string, attributes: Record<string, string>): string =>
  `<${name} ${Object.entries(attributes)
    .map(([key, value]) => `${key}="${escapeHtml(value)}"`)
    .join(' ')}>`;

export const titleOf = (data: Pick<PageData, 'path' | 'title' | 'heading'>): string =>
  data.path === '/' ? site.fullName : `${data.title} | Thane`;

const absolute = (path: string): string => (path.startsWith('/') ? `${site.url}${path}` : path);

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
  'author': { '@type': 'Person', 'name': site.author },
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

/** The questions of the FAQ page, from its headings and what is under each */
const questions = (html: string): object[] =>
  [...html.matchAll(/<h2 id="[^"]*">([\s\S]*?)<a class="anchor"[\s\S]*?<\/h2>([\s\S]*?)(?=<h2 |$)/g)]
    .map(([, question = '', answer = '']) => ({
      '@type': 'Question',
      'name': question.replace(/<[^>]+>/g, '').trim(),
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': answer
          .replace(/<div class="(?:code-window|do-and-dont)[\s\S]*$/, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim(),
      },
    }))
    .filter((one) => one.name.endsWith('?'));

const structured = ({ page, data, rendered }: BuiltPage, image: SocialImage | undefined, changed: string): object => {
  const url = data.canonical;
  const graph: object[] = [WEBSITE, PROJECT];
  const about = {
    headline: data.heading ?? data.title,
    description: data.description,
    url,
    mainEntityOfPage: url,
    dateModified: changed,
    inLanguage: site.language,
    isPartOf: { '@id': `${site.url}/#website` },
    about: { '@id': `${site.url}/#thane` },
    author: { '@type': 'Person', 'name': data.author ?? site.author },
    ...(image ? { image: absolute(image.path) } : {}),
  };
  if (data.crumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      'itemListElement': [...data.crumbs, { href: data.path, title: data.title }].map((crumb, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'name': crumb.title,
        'item': absolute(crumb.href),
      })),
    });
  }
  if (data.kind === 'post') graph.push({ '@type': 'BlogPosting', 'datePublished': data.date, ...about });
  else if (data.path.startsWith('/docs/') || data.path.startsWith('/errors/') || data.kind === 'example')
    graph.push({ '@type': 'TechArticle', ...about });
  if (data.path === '/docs/project/faq') graph.push({ '@type': 'FAQPage', 'mainEntity': questions(rendered.html) });
  if (data.kind === 'benchmark') {
    const used = new Set([...page.body.matchAll(/\{([a-z][\w-]*)\/[\w.-]+\}/g)].map((match) => match[1]!));
    const own = data.path.split('/').at(-1)!;
    const dataset = datasets.get(own) ?? [...used].map((id) => datasets.get(id)).find(Boolean);
    if (dataset) {
      graph.push({
        '@type': 'Dataset',
        'name': dataset.title,
        'description': dataset.measured,
        'url': url,
        'dateModified': dataset.date,
        'isBasedOn': dataset.source,
        'creator': { '@type': 'Person', 'name': site.author },
        'license': `${site.source}/blob/${site.branch}/LICENSE`,
        'distribution': [
          {
            '@type': 'DataDownload',
            'encodingFormat': 'application/json',
            'contentUrl': `${site.url}/data/${dataset.id}.json`,
          },
          { '@type': 'DataDownload', 'encodingFormat': 'text/csv', 'contentUrl': `${site.url}/data/${dataset.id}.csv` },
        ],
      });
    }
  }
  return { '@context': 'https://schema.org', '@graph': graph };
};

/** The parts of the head that are the same on every page */
export const COMMON_HEAD = [
  '<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>',
  // A browser that knows no SVG icon takes the first
  tag('link', { rel: 'icon', href: '/favicon.ico', sizes: '32x32' }),
  tag('link', { rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' }),
  tag('link', { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' }),
  tag('link', { rel: 'manifest', href: '/manifest.webmanifest' }),
  tag('meta', { name: 'theme-color', content: site.themeColour.dark, media: '(prefers-color-scheme: dark)' }),
  tag('meta', { name: 'theme-color', content: site.themeColour.light, media: '(prefers-color-scheme: light)' }),
].join('');

/** The picture of a page's card */
export const imageTags = (image: SocialImage): string[] => [
  tag('meta', { property: 'og:image', content: absolute(image.path) }),
  tag('meta', { property: 'og:image:width', content: '1200' }),
  tag('meta', { property: 'og:image:height', content: '630' }),
  tag('meta', { property: 'og:image:type', content: 'image/jpeg' }),
  tag('meta', { property: 'og:image:alt', content: image.alt }),
  tag('meta', { name: 'twitter:image', content: absolute(image.path) }),
  tag('meta', { name: 'twitter:image:alt', content: image.alt }),
];

export const pageHead = (built: BuiltPage, image: SocialImage | undefined, changed: string): string => {
  const { data, page } = built;
  const title = titleOf(data);
  const social = title.replace(/ \| Thane$/, '');
  const parts = [
    `<title>${escapeHtml(title)}</title>`,
    tag('meta', { name: 'description', content: data.description }),
    tag('link', { rel: 'canonical', href: data.canonical }),
    tag('link', { rel: 'alternate', type: 'text/markdown', href: data.twin, title: 'This page as Markdown' }),
    tag('meta', { property: 'og:type', content: ['page', 'benchmark'].includes(data.kind) ? 'website' : 'article' }),
    tag('meta', { property: 'og:site_name', content: site.fullName }),
    tag('meta', { property: 'og:locale', content: site.locale }),
    tag('meta', { property: 'og:url', content: data.canonical }),
    tag('meta', { property: 'og:title', content: social }),
    tag('meta', { property: 'og:description', content: data.description }),
    tag('meta', { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' }),
    tag('meta', { name: 'twitter:title', content: social }),
    tag('meta', { name: 'twitter:description', content: data.description }),
  ];
  if (image) parts.push(...imageTags(image));
  if (page.front.robots) parts.push(tag('meta', { name: 'robots', content: page.front.robots }));
  if (data.path.startsWith('/blog') || data.path === '/docs/project/releases')
    parts.push(tag('link', { rel: 'alternate', type: 'application/rss+xml', href: '/rss.xml', title: 'Thane blog' }));
  if (data.previous) parts.push(tag('link', { rel: 'prev', href: data.previous.href }));
  if (data.next) parts.push(tag('link', { rel: 'next', href: data.next.href }));
  // `</script` in a text would end the element
  parts.push(
    `<script type="application/ld+json">${JSON.stringify(structured(built, image, changed)).replaceAll('<', '\\u003c')}</script>`,
  );
  return parts.join('');
};
