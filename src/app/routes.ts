import { defineRoutes, searchString } from 'thane/router';
import { FailedPage } from './views/failed.page.js';

const URL = import.meta.env.THANE_SITE_URL ?? '';
const HOME = 'Thane, the TypeScript UI framework';

/**
 * The site's addresses. Most are pages of text, which the build makes from Markdown and writes as a file each: they
 * are one view under several patterns.
 */
export default defineRoutes(
  {
    '/': { component: () => import('./views/content.page.js').then((m) => m.HomePage), meta: { title: HOME } },
    '/docs': { component: () => import('./views/content.page.js').then((m) => m.DocsIndexPage) },
    '/docs/:section/:slug': { component: () => import('./views/content.page.js').then((m) => m.DocsPage) },
    '/errors': { component: () => import('./views/content.page.js').then((m) => m.ErrorsIndexPage) },
    '/errors/:code': { component: () => import('./views/content.page.js').then((m) => m.ErrorPage) },
    '/examples': { component: () => import('./views/content.page.js').then((m) => m.ExamplesIndexPage) },
    '/examples/:app': { component: () => import('./views/content.page.js').then((m) => m.ExampleAppPage) },
    '/examples/snippets': { component: () => import('./views/content.page.js').then((m) => m.SnippetsIndexPage) },
    '/examples/snippets/:id': { component: () => import('./views/content.page.js').then((m) => m.SnippetPage) },
    '/benchmarks': { component: () => import('./views/content.page.js').then((m) => m.BenchmarksIndexPage) },
    '/benchmarks/:name': { component: () => import('./views/content.page.js').then((m) => m.BenchmarkPage) },
    '/benchmarks/charts/:chart': { component: () => import('./views/content.page.js').then((m) => m.ChartPage) },
    '/compare': { component: () => import('./views/content.page.js').then((m) => m.ComparisonsIndexPage) },
    '/compare/:framework': { component: () => import('./views/content.page.js').then((m) => m.ComparisonPage) },
    '/blog': { component: () => import('./views/content.page.js').then((m) => m.BlogIndexPage) },
    '/blog/:slug': { component: () => import('./views/content.page.js').then((m) => m.PostPage) },
    '/agents': { component: () => import('./views/content.page.js').then((m) => m.AgentsPage) },
    '/brand': { component: () => import('./views/content.page.js').then((m) => m.BrandPage) },
    '/community': { component: () => import('./views/content.page.js').then((m) => m.CommunityPage) },
    '/learn': { component: () => import('./views/content.page.js').then((m) => m.LearnIndexPage) },
    '/learn/:chapter/:step': { component: () => import('./views/learn.page.js').then((m) => m.LearnPage) },
    '/playground': {
      component: () => import('./views/playground.page.js').then((m) => m.PlaygroundPage),
      meta: {
        title: 'Playground',
        description:
          'Write a Thane component in the browser: the compiler, the type check and the running app, with nothing to install.',
      },
      search: { example: searchString(''), app: searchString('') },
    },
    '/embed': {
      component: () => import('./views/embed.page.js').then((m) => m.EmbedPage),
      meta: { title: 'Example', robots: 'noindex' },
      search: { example: searchString('') },
    },
    '/search': {
      component: () => import('./views/search.page.js').then((m) => m.SearchPage),
      meta: {
        title: 'Search',
        description: 'Search the docs, the error codes and the examples of Thane.',
        robots: 'noindex',
      },
    },
    'notFound': {
      component: () => import('./views/missing.page.js').then((m) => m.MissingPage),
      meta: { title: 'Page not found', robots: 'noindex' },
    },
    'error': { component: FailedPage, meta: { title: 'The page did not load', robots: 'noindex' } },
    'loading': { color: '#0018f0' },
  },
  {
    meta: {
      siteUrl: URL,
      title: HOME,
      titleTemplate: (title: string) => (title === HOME ? title : `${title} | Thane`),
      siteName: 'Thane',
      locale: 'en_GB',
    },
  },
);
