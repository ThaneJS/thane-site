import { defineRoutes, searchString } from 'thane/router';
import { site } from '../../site.config.js';
import { FailedPage } from './pages/Failed.js';

/** The site's addresses. All that are not named here are texts: the files of `content/`, and what `src/build.ts` adds */
export default defineRoutes(
  {
    '/*': { component: () => import('./pages/Article.js').then((m) => m.ArticlePage) },
    '/learn/:chapter/:step': { component: () => import('./pages/Learn.js').then((m) => m.LearnPage) },
    '/playground': {
      component: () => import('./pages/Playground.js').then((m) => m.PlaygroundPage),
      meta: {
        title: 'Playground',
        description:
          'Write a Thane component in the browser: the compiler, the type check and the running app, with nothing to install.',
      },
      search: { example: searchString(''), app: searchString('') },
    },
    '/embed': {
      component: () => import('./pages/Embed.js').then((m) => m.EmbedPage),
      meta: { title: 'Example', robots: 'noindex' },
      search: { example: searchString('') },
    },
    '/search': {
      component: () => import('./pages/Search.js').then((m) => m.SearchPage),
      meta: {
        title: 'Search',
        description: 'Search the docs, the error codes and the examples of Thane.',
        robots: 'noindex',
      },
    },
    'notFound': {
      component: () => import('./pages/Missing.js').then((m) => m.MissingPage),
      meta: { title: 'Page not found', robots: 'noindex' },
    },
    'error': { component: FailedPage, meta: { title: 'The page did not load', robots: 'noindex' } },
    'loading': { color: '#0018f0' },
  },
  {
    meta: {
      siteUrl: site.url,
      title: site.fullName,
      titleTemplate: (title: string) => (title === site.fullName ? title : `${title} | Thane`),
      siteName: site.fullName,
      locale: site.locale,
    },
  },
);
