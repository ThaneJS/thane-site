/** Pieces of Markdown that the build writes: a block of code, a component with its props, a front matter */

export type Props = Record<string, unknown>;

/** A block of code, with what stands above it and the lines to point at (`2-3,7`) */
export const fence = (language: string, code: string, { title = '', marked = '' } = {}): string => {
  const longest = Math.max(2, ...[...code.matchAll(/^\s*(`{3,})/gm)].map((run) => run[1]!.length));
  const signs = '`'.repeat(longest + 1);
  const info = `${language}${title ? ` title="${title.replaceAll('"', "'")}"` : ''}${marked ? ` {${marked}}` : ''}`;
  return `${signs}${info}\n${code.replace(/\n+$/, '')}\n${signs}`;
};

/** A value as the JSON of a prop. A sign that means something to Markdown or HTML is written by its number */
const asProp = (value: unknown): string =>
  JSON.stringify(value).replace(/[`<>]/g, (sign) => `\\u00${sign.charCodeAt(0).toString(16)}`);

/** `<BarChart chart={…} />`, or with a text between its tags */
export const component = (name: string, props: Props, children = ''): string => {
  const written = Object.entries(props)
    .filter(([, value]) => value !== undefined)
    .map(([prop, value]) => ` ${prop}={${asProp(value)}}`)
    .join('');
  return children ? `<${name}${written}>\n\n${children}\n\n</${name}>` : `<${name}${written} />`;
};

/** A text with its fields: JSON is YAML too */
export const withFields = (fields: Props, body: string): string =>
  `---\n${Object.entries(fields)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => `${name}: ${JSON.stringify(value)}`)
    .join('\n')}\n---\n\n${body.trim()}\n`;

/** The language of a file, by its ending */
export const languageOfFile = (file: string): string => {
  const ending = file.slice(file.lastIndexOf('.') + 1);
  return ending === 'tsrx' ? 'tsx' : ending;
};

/** `counter wrapped title="A counter"`, as the props of a tag */
export const readProps = (text: string): Record<string, string> =>
  Object.fromEntries(
    [...text.matchAll(/([A-Za-z]\w*)(?:="([^"]*)")?/g)].map(([, name = '', value]) => [name, value ?? 'true']),
  );

/** What a text consists of at its outermost: lines, and blocks of code with what stands after their language */
export type Piece = { line: string } | { language: string; info: string; code: string };

export const piecesOf = (text: string, file: string): Piece[] => {
  const pieces: Piece[] = [];
  let open: { signs: string; info: string; lines: string[] } | undefined;
  for (const line of text.split('\n')) {
    const mark = /^(`{3,}|~{3,})(.*)$/.exec(line);
    if (open) {
      if (mark && mark[1]!.startsWith(open.signs) && !mark[2]!.trim()) {
        const [, language = '', info = ''] = /^\s*(\S*)(.*)$/.exec(open.info)!;
        pieces.push({ language: language || 'text', info, code: open.lines.join('\n') });
        open = undefined;
      } else open.lines.push(line);
    } else if (mark) open = { signs: mark[1]!, info: mark[2]!, lines: [] };
    else pieces.push({ line });
  }
  if (open) throw new Error(`${file}: a block of code has no end`);
  return pieces;
};

export const MANAGERS = ['bun', 'npm', 'pnpm', 'yarn'] as const;
export type Manager = (typeof MANAGERS)[number];

/**
 * A command in each package manager's words. It is written once, as `add thane`, `run dev`, `dlx thane init my-app`,
 * `exec thane check`, `create`, or a line that is the same for all of them.
 */
export const forPackageManager = (line: string, manager: Manager): string => {
  const [, verb = '', rest = ''] = /^(\S+)\s*(.*)$/.exec(line) ?? [];
  const words = (names: Record<Manager, string>): string => `${names[manager]}${rest ? ` ${rest}` : ''}`;
  switch (verb) {
    case 'install':
      return words({ bun: 'bun install', npm: 'npm install', pnpm: 'pnpm install', yarn: 'yarn install' });
    case 'add':
      return words({ bun: 'bun add', npm: 'npm install', pnpm: 'pnpm add', yarn: 'yarn add' });
    case 'add-dev':
      return words({ bun: 'bun add -d', npm: 'npm install --save-dev', pnpm: 'pnpm add -D', yarn: 'yarn add -D' });
    case 'run':
      return words({ bun: 'bun run', npm: 'npm run', pnpm: 'pnpm run', yarn: 'yarn' });
    case 'dlx':
      return words({ bun: 'bunx', npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx' });
    case 'exec':
      return words({ bun: 'bunx', npm: 'npx', pnpm: 'pnpm exec', yarn: 'yarn' });
    default:
      return line;
  }
};

/** A block of code of a text, as a window of the page or as commands for a terminal */
export const windowOfFence = (
  { language, info, code }: { language: string; info: string; code: string },
  id: string,
  file: string,
): string => {
  const title = /\btitle="([^"]*)"/.exec(info)?.[1];
  const marked = /\{([\d,\s-]+)\}/.exec(info)?.[1] ?? '';
  if (language === 'pm') {
    const variants = MANAGERS.map((manager) =>
      fence(
        'sh',
        code.replace(/^.+$/gm, (line) => forPackageManager(line, manager)),
      ),
    );
    return component('Commands', { title: title ?? 'Terminal', managers: [...MANAGERS] }, variants.join('\n\n'));
  }
  if (['sh', 'bash', 'shell', 'powershell'].includes(language))
    return component(
      'Commands',
      { title: title ?? (language === 'powershell' ? 'PowerShell' : 'Terminal') },
      fence(language, code),
    );
  if (['ts', 'tsx', 'js', 'jsx', 'vue', 'svelte'].includes(language) && !/\bunchecked="[^"]+"/.test(info))
    throw new Error(
      `${file}: a \`${language}\` block has to be a checked example (<Example id="…" codeOnly />), or say why it is not: unchecked="…"`,
    );
  if (language === 'json') {
    try {
      JSON.parse(code);
    } catch (error) {
      throw new Error(`${file}: a JSON block does not parse: ${String(error)}`);
    }
  }
  const name = title ?? LABELS[language] ?? 'Text';
  return component(
    'CodeWindow',
    {
      id,
      kind: 'static',
      title: name,
      sides: [{ name: 'code', label: name, files: [{ name, lines: code.split('\n').length }] }],
    },
    fence(language, code, { marked }),
  );
};

const LABELS: Record<string, string> = {
  ts: 'TypeScript',
  js: 'JavaScript',
  tsx: 'TSX',
  jsx: 'JSX',
  html: 'HTML',
  css: 'CSS',
  json: 'JSON',
  jsonc: 'JSON',
  vue: 'Vue',
  svelte: 'Svelte',
  diff: 'Diff',
  nginx: 'nginx',
  yaml: 'YAML',
  output: 'Output',
  http: 'HTTP',
};
