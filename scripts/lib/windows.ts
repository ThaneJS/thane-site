/** The parts of an article that hold code, as the HTML the site's components start from */
import type { CodeSide, CodeWindowData, ShellData } from '../../src/app/models/code.model.js';
import { highlight, languageLabel, type HighlightOptions } from './highlight.js';
import { escapeHtml } from './paths.js';

export interface WindowFile {
  name: string;
  language: string;
  code: string;
  marked?: string | undefined;
  added?: ReadonlySet<number>;
  removed?: ReadonlySet<number>;
}

export interface WindowSide extends Omit<CodeSide, 'files'> {
  files: WindowFile[];
}

export interface WindowInput extends Omit<CodeWindowData, 'sides'> {
  sides: WindowSide[];
  /** The element's id on the page */
  anchor?: string;
}

export const attribute = (value: unknown): string => escapeHtml(JSON.stringify(value));

export const codeWindow = async ({ sides, anchor, ...data }: WindowInput): Promise<string> => {
  const panes: string[] = [];
  for (const [index, side] of sides.entries()) {
    for (const file of side.files) {
      const options: HighlightOptions = {
        marked: file.marked,
        ...(file.added ? { added: file.added } : {}),
        ...(file.removed ? { removed: file.removed } : {}),
      };
      const name = sides.length > 1 ? `${side.label}, ${file.name}` : file.name;
      panes.push(
        `<pre tabindex="0" data-side="${index}" data-file="${escapeHtml(file.name)}" aria-label="${escapeHtml(name)}"${panes.length > 0 ? ' hidden' : ''}><code class="language-${file.language}">${await highlight(file.code, file.language, options)}</code></pre>`,
      );
    }
  }
  const props: CodeWindowData = {
    ...data,
    sides: sides.map(({ files, ...side }) => ({
      ...side,
      files: files.map((file) => ({
        name: file.name,
        label: file.name,
        lines: file.code.replace(/\n+$/, '').split('\n').length,
      })),
    })),
  };
  return `<div class="code-window" id="${anchor ?? data.id}" data-island="code" data-props="${attribute(props)}">${panes.join('\n')}</div>`;
};

export interface CodeFence {
  id: string;
  language: string;
  code: string;
  options: Record<string, string>;
  where: string;
}

/**
 * A command in each package manager's words. It is written once, as `add thane`, `run dev`, `dlx thane init my-app`,
 * `exec thane check`, `create`, or a line that is the same for all of them.
 */
export const forPackageManager = (line: string, manager: 'bun' | 'npm' | 'pnpm' | 'yarn'): string => {
  const [, verb = '', rest = ''] = /^(\S+)\s*(.*)$/.exec(line) ?? [];
  const words = (names: Record<typeof manager, string>): string => `${names[manager]}${rest ? ` ${rest}` : ''}`;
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

export const shellBlock = async ({
  id,
  language,
  code,
  options,
}: CodeFence): Promise<{ html: string; markdown: string }> => {
  const title = options['title'] ?? (language === 'powershell' ? 'PowerShell' : 'Terminal');
  const managers = ['bun', 'npm', 'pnpm', 'yarn'] as const;
  const several = language === 'pm';
  const variants = several
    ? managers.map((manager) =>
        code
          .split('\n')
          .map((line) => forPackageManager(line, manager))
          .join('\n'),
      )
    : [code];
  const panes = await Promise.all(
    variants.map(
      async (text, index) =>
        `<pre tabindex="0" aria-label="${escapeHtml(several ? `${title}, ${managers[index]}` : title)}"${several ? ` data-pm="${managers[index]}"` : ''}><code class="language-sh">${await highlight(text, 'sh')}</code></pre>`,
    ),
  );
  const props: ShellData = { id, title, variants: several ? [...managers] : [title] };
  return {
    html: `<div class="code-window" id="${id}" data-island="shell" data-props="${attribute(props)}">${panes.join('\n')}</div>`,
    markdown: several
      ? `\`\`\`sh\n${variants[0]}\n\`\`\`\n\nWith npm:\n\n\`\`\`sh\n${variants[1]}\n\`\`\``
      : `\`\`\`${language}\n${code}\n\`\`\``,
  };
};

export { languageLabel };
