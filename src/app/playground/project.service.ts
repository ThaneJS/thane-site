/** Projects of the playground: where they come from, how they are kept on the device, and how they leave it */
import { zip } from '../services/zip.service.js';

export type Files = Record<string, string>;

export interface Project {
  /** `example:counter`, `app:basic-store`, or `shared` for one that came in a link */
  id: string;
  title: string;
  files: Files;
}

export interface ExampleEntry {
  id: string;
  title: string;
  /** The page or the topic it belongs to */
  group: string;
}

const json = async <T>(address: string, signal?: AbortSignal): Promise<T | null> => {
  const response = await fetch(address, signal ? { signal } : {});
  if (response.status === 404 || response.headers.get('Content-Type')?.includes('text/html')) return null;
  if (!response.ok) throw new Error(`${address}: ${response.status} ${response.statusText}`);
  return (await response.json()) as T;
};

// ---- In a link

const pack = async (text: string): Promise<string> => {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
};
/** A link holds text for people to type: a short one that unpacks to a great deal was made to do harm */
const MOST = 4_000_000;
const unpack = async (packed: string): Promise<string> => {
  const binary = atob(packed.replaceAll('-', '+').replaceAll('_', '/'));
  const bytes = Uint8Array.from(binary, (one) => one.charCodeAt(0));
  const reader = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'))
    .pipeThrough(new TextDecoderStream())
    .getReader();
  let text = '';
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    text += part.value;
    if (text.length > MOST) throw new Error('The project in this link is too large');
  }
  return text;
};

/** The address that holds a whole project after its `#`, which no server is sent */
export const shareLink = async ({ title, files }: Project): Promise<string> =>
  `${location.origin}/playground#code=${await pack(JSON.stringify({ title, files }))}`;

const isFiles = (value: unknown): value is Files =>
  typeof value === 'object' &&
  value !== null &&
  Object.entries(value).every(([name, text]) => isFileName(name) && typeof text === 'string');

/** Why a name is no good for a file, or nothing */
export const nameProblem = (name: string): string => {
  if (!name.trim()) return 'A file needs a name.';
  if (!/^[\w@./-]+$/.test(name)) return 'Letters, digits, dots, dashes and slashes only.';
  if (/^\/|\/\/|(^|\/)\.\.?(\/|$)|\/$/.test(name)) return 'Write a path from the project, like src/app/cart.store.ts.';
  if (!/\.(ts|css|json|html|svg|md|txt)$/.test(name)) return 'It ends with .ts, .css, .json, .html, .svg, .md or .txt.';
  return '';
};
const isFileName = (name: string): boolean => nameProblem(name) === '';

const fromLink = async (hash: string): Promise<Project | null> => {
  const packed = /^#?code=([\w-]+)$/.exec(hash)?.[1];
  if (!packed) return null;
  const found = JSON.parse(await unpack(packed)) as { title?: unknown; files?: unknown };
  if (!isFiles(found.files)) throw new Error('This link holds no project');
  return { id: 'shared', title: String(found.title ?? 'Shared project').slice(0, 80), files: found.files };
};

// ---- From the site

/** The project an address names. Null when there is none */
export const loadProject = async (
  address: { example?: string | undefined; app?: string | undefined; hash: string },
  signal: AbortSignal,
): Promise<Project | null> => {
  const shared = await fromLink(address.hash);
  if (shared) return shared;
  if (address.app) {
    const app = await json<{ title: string; files: Files }>(`/apps/${encodeURIComponent(address.app)}.json`, signal);
    return app && { id: `app:${address.app}`, title: app.title, files: app.files };
  }
  const id = address.example || 'counter';
  const example = await json<{ title: string; files: Files }>(
    `/playground/examples/${encodeURIComponent(id)}.json`,
    signal,
  );
  return example && { id: `example:${id}`, title: example.title, files: example.files };
};

export const loadExamples = async (signal: AbortSignal): Promise<ExampleEntry[]> =>
  (await json<ExampleEntry[]>('/playground/examples/index.json', signal)) ?? [];

// ---- On the device

const PREFIX = 'thane:playground:';
const MOST_KEPT = 12;

/** The changed files of a project that was open before */
export const keptFiles = (id: string): Files | null => {
  try {
    const found = JSON.parse(localStorage.getItem(PREFIX + id) ?? 'null') as { files?: unknown } | null;
    return found && isFiles(found.files) ? found.files : null;
  } catch {
    return null;
  }
};

export const keepFiles = (id: string, files: Files | null): void => {
  try {
    if (files === null) return localStorage.removeItem(PREFIX + id);
    const old = Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX) && key !== PREFIX + id)
      .map((key) => ({ key, at: Number((JSON.parse(localStorage.getItem(key)!) as { at?: number }).at ?? 0) }))
      .sort((a, b) => b.at - a.at)
      .slice(MOST_KEPT - 1);
    for (const { key } of old) localStorage.removeItem(key);
    localStorage.setItem(PREFIX + id, JSON.stringify({ at: Date.now(), files }));
  } catch {
    // No storage, or a full one: the work holds as long as the page is open
  }
};

// ---- As files

const INDEX = (title: string, styles: string): string => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title.replace(/[<&]/g, '')}</title>
    <style>
${styles.replace(/^(?=.)/gm, '      ')}
    </style>
  </head>
  <body></body>
</html>
`;

/** The project with everything it needs to run on a computer: `bun install`, `bun run dev` */
export const wholeProject = async ({ title, files }: Project): Promise<Files> => {
  const styles = files['index.html'] ? '' : await (await fetch('/example.css')).text();
  return {
    'package.json': `${JSON.stringify(
      {
        name: 'thane-playground',
        private: true,
        type: 'module',
        scripts: {
          dev: 'thane dev',
          build: 'thane build --prod',
          serve: 'thane serve --prod',
          check: 'thane check',
        },
        devDependencies: { bun: '1.5.0', thane: 'latest' },
      },
      null,
      2,
    )}\n`,
    'tsconfig.json': '{ "extends": "thane/tsconfig.json" }\n',
    '.gitignore': 'node_modules\ndist\n.thane\n',
    'index.html': INDEX(title, styles.trim()),
    'README.md': `# ${title}\n\nMade in the Thane playground. It needs Bun: https://bun.sh\n\n\`\`\`sh\nbun install\nbun run dev\n\`\`\`\n`,
    ...files,
  };
};

export const downloadProject = async (project: Project): Promise<void> => {
  const name = project.id.split(':').at(-1)!;
  const bytes = zip(await wholeProject(project), name);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' }));
  link.download = `${name}.zip`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
};

const LANGUAGE: Record<string, string> = { ts: 'ts', css: 'css', json: 'json', html: 'html', svg: 'xml', md: 'md' };
/** The project as one Markdown text, to paste into a coding agent */
export const projectAsMarkdown = ({ title, files }: Project, problems: string[]): string =>
  [
    `# ${title}`,
    'A project in Thane, a TypeScript UI framework. Its guide for agents: https://github.com/thanejs/thane/blob/master/AGENTS.md. Check your changes with `thane check`.',
    ...(problems.length > 0 ? ['The build says:', problems.map((one) => `- ${one}`).join('\n')] : []),
    ...Object.entries(files).map(([name, text]) => {
      const fence = text.includes('```') ? '````' : '```';
      return `\`${name}\`:\n\n${fence}${LANGUAGE[name.split('.').at(-1)!] ?? ''}\n${text.trimEnd()}\n${fence}`;
    }),
  ].join('\n\n') + '\n';
