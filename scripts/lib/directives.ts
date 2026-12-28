/** What each `::name` line of a page becomes: its part of the article, and its part of the Markdown twin */
import type { CodeWindowData } from '../../src/app/models/code.model.js';
import { FRAMEWORK_NAMES, type Framework } from '../../site.config.js';
import { compiledOutput } from './compiled.js';
import { chartOf, datasets, race, statOf } from './data.js';
import { changedLines } from './diff.js';
import type { Example, Side } from './examples.js';
import { appDirective } from './generators/apps.js';
import { languageOfFile } from './highlight.js';
import type { Directive, DirectiveOutput } from './markdown.js';
import { escapeHtml, hash } from './paths.js';
import { attribute, codeWindow, type WindowFile, type WindowSide } from './windows.js';

export const SIDE_LABELS: Record<string, string> = {
  thane: 'Thane',
  before: 'Before',
  after: 'After',
  example: '',
  ...FRAMEWORK_NAMES,
  ripple: 'Ripple',
};

/** The address of an example's module: its name carries the hash of what it holds */
export const moduleAddress = (example: Example, side: Side): string =>
  `/_x/${example.id}-${side.name}-${hash(side.module!.code).slice(0, 8)}.js`;

const fence = (file: string, code: string, language = languageOfFile(file)): string =>
  `\`${file}\`:\n\n\`\`\`${language}\n${code.replace(/\n+$/, '')}\n\`\`\``;

/** The files of a side for a reader of Markdown */
const sideAsMarkdown = (side: Side): string =>
  Object.entries(side.files)
    .map(([name, code]) => fence(`src/${name}`, code))
    .join('\n\n');

export const diagnosticText = (side: Side): string =>
  side.diagnostics
    .map(
      (one) =>
        `${one.file}:${one.line}:${one.column}: ${one.severity} ${one.code}: ${one.message}${one.fix ? `\n    fix: ${one.fix}` : ''}`,
    )
    .join('\n');

const windowSide = (example: Example, side: Side, marks: Record<string, Partial<WindowFile>>): WindowSide => ({
  name: side.name,
  label: SIDE_LABELS[side.name] ?? side.name,
  files: Object.entries(side.files).map(([name, code], index) => ({
    name,
    language: languageOfFile(name),
    code,
    ...(index === 0 && example.meta.mark && side === example.sides.at(-1) ? { marked: example.meta.mark } : {}),
    ...marks[name],
  })),
  ...(side.module && !side.site
    ? { module: moduleAddress(example, side), gzip: side.module.gzip, bytes: side.module.bytes }
    : {}),
  ...(side.site ? { frame: `/x/${example.id}/`, gzip: side.module!.gzip, bytes: side.module!.bytes } : {}),
  ...(side.diagnostics.length > 0
    ? {
        diagnostics: side.diagnostics.map(({ severity, code, message, file, line, column, sourceLine, fix }) => ({
          severity,
          code,
          message,
          file,
          line,
          column,
          sourceLine: sourceLine ?? null,
          fix: fix ?? null,
        })),
      }
    : {}),
});

/** An example as a window of the page */
export const exampleWindow = async (
  example: Example,
  options: { anchor?: string; kind?: CodeWindowData['kind']; wrapped?: boolean } = {},
): Promise<string> => {
  const { meta, sides } = example;
  const kind = options.kind ?? meta.kind;
  const marks: Record<string, Partial<WindowFile>>[] = sides.map(() => ({}));
  if ((kind === 'change' || kind === 'error') && sides.length > 1) {
    for (const [name, after] of Object.entries(sides[1]!.files)) {
      const before = sides[0]!.files[name];
      if (before === undefined) continue;
      const { removed, added } = changedLines(before, after);
      marks[0]![name] = { removed };
      marks[1]![name] = { added };
    }
  }
  return codeWindow({
    id: example.id,
    kind,
    title: meta.title,
    anchor: options.anchor ?? `example-${example.id}`,
    sides:
      kind === 'static'
        ? (sides
            .slice(-1)
            .map((side) => ({ ...windowSide(example, side, {}), module: undefined, frame: undefined })) as WindowSide[])
        : sides.map((side, index) => windowSide(example, side, marks[index]!)),
    ...(meta.run ? { run: meta.run } : {}),
    ...(meta.height ? { height: meta.height } : {}),
    ...(options.wrapped ? { wrapped: true } : {}),
    shared: kind !== 'static',
  });
};

export const exampleMarkdown = (example: Example, kind = example.meta.kind as string): string => {
  const { sides, meta } = example;
  if (kind === 'error') {
    const [before, after] = sides;
    return [
      sideAsMarkdown(before!),
      `The build refuses it:\n\n\`\`\`text\n${diagnosticText(before!)}\n\`\`\``,
      ...(after ? [`Fixed:\n\n${sideAsMarkdown(after)}`] : []),
    ].join('\n\n');
  }
  if (kind === 'change') return `Before:\n\n${sideAsMarkdown(sides[0]!)}\n\nAfter:\n\n${sideAsMarkdown(sides[1]!)}`;
  if (kind === 'compare') {
    return sides.map((side) => `In ${SIDE_LABELS[side.name] ?? side.name}:\n\n${sideAsMarkdown(side)}`).join('\n\n');
  }
  return `${sideAsMarkdown(sides.at(-1)!)}${kind === 'live' ? `\n\n${meta.summary}` : ''}`;
};

const PREFORMATTED_PROMPT = 'Read the guide first, then write the app, and run `thane check` after every change.';

export interface DirectiveSources {
  example: (id: string) => Example;
  /** The pages that a list of a page is made of */
  list: (name: string, options: Record<string, string>) => DirectiveOutput | Promise<DirectiveOutput>;
  usedCharts: Set<string>;
}

export const runDirective = async (
  { name, argument, options }: Directive,
  sources: DirectiveSources,
  where: string,
): Promise<DirectiveOutput> => {
  switch (name) {
    case 'live':
    case 'error':
    case 'change':
    case 'compare':
    case 'static': {
      const example = sources.example(argument);
      const { kind } = example.meta;
      if (name !== kind && name !== 'static') {
        throw new Error(`${where}: \`::${name} ${argument}\`, and the example is one of kind "${kind}"`);
      }
      return {
        html: await exampleWindow(example, {
          ...(name === 'static' ? { kind: 'static' } : {}),
          wrapped: options['lines'] === 'wrapped',
        }),
        markdown: exampleMarkdown(example, name),
        text: `${example.meta.title}. ${example.meta.summary}`,
        anchors: [`example-${example.id}`],
      };
    }
    case 'compiled': {
      const example = sources.example(argument);
      const side = example.sides.at(-1)!;
      const output = await compiledOutput(example, side);
      const [source = ''] = Object.keys(side.files);
      return {
        html: await codeWindow({
          id: `compiled-${example.id}`,
          kind: 'compiled',
          title: example.meta.title,
          sides: [
            {
              name: 'source',
              label: 'You write',
              files: [{ name: source, language: 'ts', code: side.files[source]! }],
            },
            {
              name: 'output',
              label: 'The build writes',
              files: [{ name: source.replace(/\.ts$/, '.js'), language: 'js', code: output }],
            },
          ],
        }),
        markdown: `${fence(`src/${source}`, side.files[source]!)}\n\nThe build writes:\n\n\`\`\`js\n${output}\n\`\`\``,
        text: `${example.meta.title}. ${example.meta.summary}`,
        anchors: [`compiled-${example.id}`],
      };
    }
    case 'chart': {
      const chart = chartOf(argument);
      sources.usedCharts.add(argument);
      const rows = chart.panels.flatMap((panel) =>
        panel.rows.map(
          (row) =>
            `| ${chart.panels.length > 1 ? `${panel.title} | ` : ''}${row.name}${row.version ? ` ${row.version}` : ''} | ${chart.prefix ?? ''}${row.value.toFixed(chart.decimals)}${row.low === undefined ? '' : ` (${row.low.toFixed(chart.decimals)} to ${row.high!.toFixed(chart.decimals)})`} |`,
        ),
      );
      return {
        html: `<div class="chart-place" id="chart-${chart.id}" data-island="chart" data-props="${attribute(chart)}"></div>`,
        markdown: `**${chart.title}.** ${chart.measured} ${chart.better === 'lower' ? 'Lower is better.' : 'Higher is better.'}\n\n| ${chart.panels.length > 1 ? 'Task | ' : ''}Framework | ${chart.unit} |\n| ${chart.panels.length > 1 ? '--- | ' : ''}--- | --- |\n${rows.join('\n')}\n\n${chart.run}, ${chart.date}. [Source](${chart.source}).`,
        text: `${chart.title}. ${chart.measured}`,
        anchors: [`chart-${chart.id}`],
      };
    }
    case 'stat': {
      const stat = statOf(argument);
      return {
        html: `<div class="stat-place" data-island="stat" data-props="${attribute(stat)}"></div>`,
        markdown: `**${stat.prefix}${stat.value.toFixed(stat.decimals)}${stat.suffix}** ${stat.sentence} ([${stat.method}](${stat.href}))`,
      };
    }
    case 'race': {
      const data = race();
      return {
        html: `<div class="race-place" data-island="race" data-props="${attribute(data)}"></div>`,
        markdown: `[${data.run}](${data.source}) has the medians of each operation.`,
      };
    }
    case 'device':
      return {
        html: '<div class="device-place" data-island="device"></div>',
        markdown:
          'The page has a component that times Thane as it creates, changes, swaps and clears 1,000 and 10,000 rows in the browser it is open in.',
      };
    case 'prompt': {
      // The prompt is the option `text`, or one made for an example
      const text =
        options['text'] ??
        `Build ${options['what'] ?? 'this app'} with Thane, the TypeScript UI framework.\n\n1. Read the guide at {site}/AGENTS.md. It has every form Thane accepts.\n2. Start with \`bunx thane init\`, and write the app in src/app/.\n3. Run \`thane check\` after every change. Each error has a \`fix:\` line that says what to write.\n4. The work is done when \`thane check\` prints "Check passed." and \`thane build --prod\` succeeds.${options['details'] ? `\n\n${options['details']}` : ''}`;
      const title = options['title'] ?? 'Build this with an agent';
      return {
        html: `<div class="prompt-place" data-island="prompt" data-title="${escapeHtml(title)}"><pre><code>${escapeHtml(text)}</code></pre></div>`,
        markdown: `**${title}:**\n\n\`\`\`text\n${text}\n\`\`\``,
        text: PREFORMATTED_PROMPT,
      };
    }
    case 'history': {
      const dataset = datasets.get(argument);
      if (!dataset?.history) throw new Error(`${where}: content/data/${argument}.json has no history`);
      const rows = dataset.history.map((one) => ({
        run: one.run,
        cells: [
          `<a href="${one.source}">${one.run}</a>`,
          one.score.toFixed(2),
          `${one.placeWithoutNote} of ${one.entriesWithoutNote}`,
          `${one.place} of ${one.entries}`,
        ],
      }));
      return {
        html: `<div class="table-scroll" tabindex="0" role="region" aria-label="Earlier runs"><table><thead><tr><th>Run</th><th class="number">Thane's score</th><th class="number">Place without a note</th><th class="number">Place of all</th></tr></thead><tbody>${rows.map((row) => `<tr><td>${row.cells[0]}</td><td class="number">${row.cells[1]}</td><td class="number">${row.cells[2]}</td><td class="number">${row.cells[3]}</td></tr>`).join('')}</tbody></table></div>`,
        markdown: `| Run | Thane's score | Place without a note | Place of all |\n| --- | --- | --- | --- |\n${dataset.history.map((one) => `| [${one.run}](${one.source}) | ${one.score.toFixed(2)} | ${one.placeWithoutNote} of ${one.entriesWithoutNote} | ${one.place} of ${one.entries} |`).join('\n')}`,
      };
    }
    case 'image': {
      const { alt, width, height, caption } = options;
      if (!alt || !width || !height) throw new Error(`${where}: \`::image ${argument}\` needs alt, width and height`);
      return {
        html: `<figure class="picture"><img src="${argument}" alt="${escapeHtml(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async" />${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}</figure>`,
        markdown: `![${alt}](${argument})`,
      };
    }
    case 'app':
    case 'app-cards':
      return appDirective(name, argument);
    default:
      return sources.list(name, { ...options, argument });
  }
};

export const frameworkName = (id: string): string => FRAMEWORK_NAMES[id as Framework] ?? id;
