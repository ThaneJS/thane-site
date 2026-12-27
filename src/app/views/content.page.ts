import { definePage, html } from 'thane';
import { loadPage, showHead } from '../services/content.service.js';
import { ContentView } from '../ui/content-view.component.js';

/**
 * The pages of text. Each address has its own page here, as a route's page names its pattern, and all of them load the
 * article of their address and show it in the same view.
 */

export const HomePage = definePage(
  '/',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const DocsIndexPage = definePage(
  '/docs',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const DocsPage = definePage(
  '/docs/:section/:slug',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const ErrorsIndexPage = definePage(
  '/errors',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const ErrorPage = definePage(
  '/errors/:code',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const ExamplesIndexPage = definePage(
  '/examples',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const ExampleAppPage = definePage(
  '/examples/:app',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const SnippetsIndexPage = definePage(
  '/examples/snippets',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const SnippetPage = definePage(
  '/examples/snippets/:id',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const BenchmarksIndexPage = definePage(
  '/benchmarks',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const BenchmarkPage = definePage(
  '/benchmarks/:name',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const ChartPage = definePage(
  '/benchmarks/charts/:chart',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const ComparisonsIndexPage = definePage(
  '/compare',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const ComparisonPage = definePage(
  '/compare/:framework',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const BlogIndexPage = definePage(
  '/blog',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const PostPage = definePage(
  '/blog/:slug',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const AgentsPage = definePage(
  '/agents',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const BrandPage = definePage(
  '/brand',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const CommunityPage = definePage(
  '/community',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);

export const LearnIndexPage = definePage(
  '/learn',
  ({ path }, signal) => loadPage(path, signal),
  ({ data }) => {
    showHead(data.data);
    return html`${ContentView({ page: data.data, article: data.article, navigation: data.navigation })}`;
  },
);
