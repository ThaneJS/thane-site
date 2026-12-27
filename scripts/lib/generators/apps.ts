/** `::app` and `::app-cards`: the example apps on a page */
import { site } from '../../../site.config.js';
import { appIds, loadApp, picture, type ExampleApp } from '../apps.js';
import type { DirectiveOutput } from '../markdown.js';
import { escapeHtml } from '../paths.js';

const loaded = new Map<string, Promise<ExampleApp>>();
export const appOf = (id: string): Promise<ExampleApp> => {
  const known = loaded.get(id);
  if (known) return known;
  const app = loadApp(id);
  loaded.set(id, app);
  return app;
};

const kilobytes = (bytes: number): string => `${(bytes / 1000).toFixed(1)} KB`;

const sourceLink = (id: string, file: string, line?: number): string =>
  `${site.source}/blob/${site.branch}/content/examples/apps/${id}/${file}${line ? `#L${line}` : ''}`;

/** The app running, and the ways to its code */
const appWindow = async (id: string): Promise<DirectiveOutput> => {
  const app = await appOf(id);
  const files = Object.keys(app.files).filter((name) => name.startsWith('src/'));
  const rows = app.coverage.map(
    (one) =>
      `<tr><td>${escapeHtml(one.capability)}</td><td><a href="${sourceLink(id, one.file, one.line)}"><code>${escapeHtml(one.file.replace(/^src\/(app\/)?/, ''))}</code>, line ${one.line}</a></td><td>${(one.exports ?? []).map((name) => `<code>${escapeHtml(name)}</code>`).join(' ')}</td></tr>`,
  );
  return {
    html: `<div class="window app-window" id="app-${id}">
<div class="window-bar"><span class="file-tab">${escapeHtml(app.title)}</span><span class="window-tools"><a class="window-tool" href="/apps/${id}/" data-native target="_blank">Open in a tab</a></span></div>
<iframe src="/apps/${id}/" title="${escapeHtml(app.title)}, running" loading="lazy"></iframe>
<div class="window-status"><span class="builds">${app.lines.toLocaleString('en-GB')} lines in ${files.length} files, ships ${kilobytes(app.gzip)} compressed</span><a class="open" href="/playground?app=${id}">Open in the playground <i class="icon i-arrow"></i></a><a class="open" href="/apps/${id}.zip" data-native>Download the project</a></div>
</div>${
      rows.length > 0
        ? `\n<h2 id="coverage">What it shows, and where <a class="anchor" href="#coverage" aria-label="Link to: What it shows, and where">#</a></h2><div data-island="filter" data-label="Filter by capability or export"><div data-payload><div class="table-scroll" tabindex="0" role="region" aria-label="Capabilities in the code"><table><thead><tr><th>Capability</th><th>In the code</th><th>Exports</th></tr></thead><tbody>${rows.join('')}</tbody></table></div></div></div>`
        : ''
    }`,
    markdown: `The app runs at ${site.url}/apps/${id}/, and its files are at ${site.url}/apps/${id}.json: ${app.lines} lines in ${files.length} files.\n\n${files.map((name) => `- [\`${name}\`](${sourceLink(id, name)})`).join('\n')}${
      app.coverage.length > 0
        ? `\n\n## What it shows, and where\n\n| Capability | In the code |\n| --- | --- |\n${app.coverage.map((one) => `| ${one.capability} | [\`${one.file}\`](${sourceLink(id, one.file, one.line)}) |`).join('\n')}`
        : ''
    }`,
    anchors: [`app-${id}`, ...(rows.length > 0 ? ['coverage'] : [])],
  };
};

const appCards = async (): Promise<DirectiveOutput> => {
  // An app that does not build is reported where it is written out
  const apps = (await Promise.all(appIds().map((id) => appOf(id).catch(() => undefined)))).filter(
    (one) => one !== undefined,
  );
  const cards = [
    {
      id: 'counter',
      title: 'The one-file app',
      text: 'One component with a signal, a derived value and a condition. The whole of it fits on a screen.',
      page: '/examples/counter',
      open: '/playground?example=counter',
      size: '',
    },
    ...apps.map((app) => ({
      ...app,
      open: `/playground?app=${app.id}`,
      size: `${app.lines.toLocaleString('en-GB')} lines, ships ${kilobytes(app.gzip)}`,
    })),
  ];
  return {
    html: `<ul class="cards app-cards">${cards
      .map((one) => {
        const image = picture(one.id);
        return `<li>${image ? `<img src="${image}" alt="" width="640" height="400" loading="lazy" decoding="async">` : ''}<h3><a href="${one.page}">${escapeHtml(one.title)}</a></h3><p>${escapeHtml(one.text)}</p>${one.size ? `<p class="card-date">${one.size}</p>` : ''}<p><a href="${one.open}">Open in the playground</a></p></li>`;
      })
      .join('')}</ul>`,
    markdown: cards.map((one) => `- [${one.title}](${one.page}): ${one.text}`).join('\n'),
  };
};

export const appDirective = (name: string, id: string): Promise<DirectiveOutput> =>
  name === 'app' ? appWindow(id) : appCards();
