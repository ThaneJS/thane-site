/** The example apps on a page: each as a card, and as a window with the app running and the ways to its code */
import { site } from '../../site.config.js';
import type { Card } from '../app/models/Page.js';
import { appIds, loadApp, picture, type ExampleApp } from './apps.js';
import { component } from './markdown.js';

const loaded = new Map<string, Promise<ExampleApp>>();
export const appOf = (id: string): Promise<ExampleApp> => {
  if (!loaded.has(id)) loaded.set(id, loadApp(id));
  return loaded.get(id)!;
};

const kilobytes = (bytes: number): string => `${(bytes / 1000).toFixed(1)} KB`;
const sizeOf = ({ lines, gzip }: ExampleApp): string =>
  `${lines.toLocaleString('en-GB')} lines, ships ${kilobytes(gzip)} compressed`;

const sourceLink = (id: string, file: string, line?: number): string =>
  `${site.source}/blob/${site.branch}/data/examples/apps/${id}/${file}${line ? `#L${line}` : ''}`;

/** The app running, and a table of what it shows and where */
export const exampleApp = async (id: string): Promise<string> => {
  const app = await appOf(id);
  const window = component('AppWindow', { id, title: app.title, size: sizeOf(app) });
  if (app.coverage.length === 0) return window;
  const rows = app.coverage.map(
    ({ capability, file, line, exports = [] }) =>
      `| ${capability} | [\`${file.replace(/^src\/(app\/)?/, '')}\`, line ${line}](${sourceLink(id, file, line)}) | ${exports.map((name) => `\`${name}\``).join(' ')} |`,
  );
  const table = `| Capability | In the code | Exports |\n| --- | --- | --- |\n${rows.join('\n')}`;
  return `${window}\n\n## What it shows, and where {#coverage}\n\n${component('TableFilter', { label: 'Filter by capability or export' }, table)}`;
};

export const appCards = async (): Promise<Card[]> => {
  // An app that does not build is reported where its files are written
  const apps = (await Promise.all(appIds().map((id) => appOf(id).catch(() => undefined)))).filter(
    (one) => one !== undefined,
  );
  return [
    {
      id: 'counter',
      title: 'The one-file app',
      text: 'One component with a signal, a derived value and a condition. The whole of it fits on a screen.',
      page: '/examples/counter',
      open: '/playground?example=counter',
    },
    ...apps.map((app) => ({ ...app, open: `/playground?app=${app.id}`, note: sizeOf(app) })),
  ].map(({ id, title, text, page, open, ...more }) => {
    const image = picture(id);
    return {
      href: page,
      title,
      text,
      ...('note' in more ? { note: more.note } : {}),
      ...(image ? { image } : {}),
      links: [{ href: open, title: 'Open in the playground' }],
    };
  });
};
