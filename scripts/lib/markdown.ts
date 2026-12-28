/**
 * From a page's Markdown to its article and its Markdown twin.
 *
 * A line `::name argument key=value` is a directive: `::live counter` puts an example into the page. Each directive has
 * two forms, the HTML of the article and the plain Markdown of the twin, and both come from here, so no page has a
 * second copy that someone has to keep.
 */
import type { TocEntry } from '../../src/app/models/page.model.js';
import { highlight, languageLabel } from './highlight.js';
import { codeWindow, shellBlock, type CodeFence } from './windows.js';
import { escapeHtml, kebab } from './paths.js';

export interface Rendered {
  html: string;
  markdown: string;
  toc: TocEntry[];
  /** Ids on the page that a link may name */
  anchors: Set<string>;
  /** Links the page has, as written */
  links: string[];
  /** The examples the page shows */
  examples: string[];
  /** Sections as plain text, for the search */
  sections: { id: string; heading: string; text: string }[];
}

export interface DirectiveOutput {
  html: string;
  markdown: string;
  /** Text for the search, when the HTML holds more than a reader would look for */
  text?: string;
  anchors?: string[];
}

export interface Directive {
  name: string;
  argument: string;
  options: Record<string, string>;
}

export interface RenderContext {
  page: string;
  file: string;
  /** Whether a heading has to have an id of its own in the text */
  strictIds: boolean;
  directive: (directive: Directive) => Promise<DirectiveOutput>;
  /** The page of an API name, an error code or a glossary term */
  linkFor: (code: string) => string | undefined;
  term: (text: string) => { id: string; definition: string } | undefined;
  terms: RegExp | undefined;
}

const DIRECTIVE = /^::([a-z][a-z-]*)(?:[ \t]+(.*))?$/;

/** `counter kind=live title="A counter"` */
export const parseArguments = (text: string): { argument: string; options: Record<string, string> } => {
  const options: Record<string, string> = {};
  const rest = text.replace(/(\w[\w-]*)=(?:"([^"]*)"|(\S+))/g, (_all, key: string, quoted?: string, bare?: string) => {
    options[key] = quoted ?? bare ?? '';
    return '';
  });
  return { argument: rest.trim(), options };
};

/** What a line of HTML says, for the twin: the columns and bands of a promo page are nothing to one who reads text */
const withoutLayout = (line: string): string =>
  line
    .replace(/<h1[^>]*>(?:<span class="eyebrow">.*?<\/span>)?(.*?)<\/h1>/g, '**$1**')
    .replace(/<a\s[^>]*?href="([^"]+)"[^>]*>(.*?)<\/a>/g, '[$2]($1)')
    .replace(/<img\s[^>]*?src="([^"]+)"[^>]*?alt="([^"]*)"[^>]*>/g, '![$2]($1)')
    .replace(/<code>(.*?)<\/code>/g, ': `$1`')
    .replace(/<li>/g, '\n- ')
    .replace(/<\/?[a-z][^>]*>/g, '')
    .trim();

const BLOCKS: Record<string, { open: (title: string) => string; close: string; twin: (title: string) => string }> = {
  note: {
    open: (title) => `<aside class="callout note"><p class="callout-title">${escapeHtml(title || 'Note')}</p>`,
    close: '</aside>',
    twin: (title) => `**${title || 'Note'}:**`,
  },
  warning: {
    open: (title) => `<aside class="callout warning"><p class="callout-title">${escapeHtml(title || 'Warning')}</p>`,
    close: '</aside>',
    twin: (title) => `**${title || 'Warning'}:**`,
  },
  details: {
    open: (title) =>
      `<details class="fold"><summary>${escapeHtml(title || 'Deep dive')}</summary><div class="fold-body">`,
    close: '</div></details>',
    twin: (title) => `**${title || 'Deep dive'}**`,
  },
};

const plain = (html: string): string =>
  html
    .replace(/<[^>]+>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');

const API_LINK = /<a class="api"[^>]*>(.*?)<\/a>/g;

/** Stand for `<kbd>` and `</kbd>` while the text is read: markup inside a line is a text to Bun's Markdown */
const KEY = ['\uE000', '\uE001'] as const;
const keepKeys = (text: string): string =>
  text.replace(/(`+)[^`][\s\S]*?\1|<\/?kbd>/g, (found) =>
    found === '<kbd>' ? KEY[0] : found === '</kbd>' ? KEY[1] : found,
  );

/** A text of one line, without a paragraph around it */
export const inlineMarkdown = (text: string): string =>
  Bun.markdown.render(text, {
    text: escapeHtml,
    paragraph: (inside) => inside,
    strong: (inside) => `<strong>${inside}</strong>`,
    emphasis: (inside) => `<em>${inside}</em>`,
    codespan: (inside) => `<code>${inside}</code>`,
    link: (inside, { href }) => `<a href="${escapeHtml(href)}">${inside}</a>`,
  });

export const renderMarkdown = async (source: string, context: RenderContext): Promise<Rendered> => {
  const anchors = new Set<string>();
  const links: string[] = [];
  const examples: string[] = [];
  const toc: TocEntry[] = [];
  const sections: Rendered['sections'] = [{ id: '', heading: '', text: '' }];
  const htmlParts = new Map<string, string>();
  const twin: string[] = [];
  const article: string[] = [];
  const place = (html: string): string => {
    const key = `<!--part-${htmlParts.size}-->`;
    htmlParts.set(key, html);
    return key;
  };

  // Directives first, line by line and never inside a fence. What they make waits outside the Markdown
  let fence: { mark: string; info: string; lines: string[] } | undefined;
  let blocks = 0;
  const open: string[] = [];
  for (const line of source.split('\n')) {
    const mark = /^(\s*)(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (mark && mark[2]!.startsWith(fence.mark) && mark[3]!.trim() === '') {
        const made = renderFence(fence.info, fence.lines.join('\n'), context, ++blocks);
        article.push('', place(made.html), '');
        twin.push(made.markdown);
        fence = undefined;
      } else fence.lines.push(line);
      continue;
    }
    if (mark && mark[1] === '') {
      fence = { mark: mark[2]!, info: mark[3]!.trim(), lines: [] };
      continue;
    }
    const directive = DIRECTIVE.exec(line);
    if (!directive) {
      article.push(line);
      twin.push(line.startsWith('<') ? withoutLayout(line) : line);
      continue;
    }
    const [, name = '', rest = ''] = directive;
    if (name === 'end') {
      const block = open.pop();
      if (!block) throw new Error(`${context.file}: \`::end\` ends nothing`);
      article.push('', place(BLOCKS[block]!.close), '');
      continue;
    }
    const block = BLOCKS[name];
    if (block) {
      open.push(name);
      article.push('', place(block.open(rest)), '');
      twin.push(block.twin(rest), '');
      continue;
    }
    const { argument, options } = parseArguments(rest);
    const made = await context.directive({ name, argument, options });
    if (['live', 'error', 'change', 'compiled', 'static', 'compare'].includes(name)) examples.push(argument);
    for (const id of made.anchors ?? []) anchors.add(id);
    article.push('', place(made.html), '');
    twin.push(made.markdown);
    if (made.text) sections.at(-1)!.text += ` ${made.text}`;
  }
  if (fence) throw new Error(`${context.file}: a code fence has no end`);
  if (open.length > 0) throw new Error(`${context.file}: \`::${open.at(-1)}\` has no \`::end\``);

  const usedTerms = new Set<string>();
  // A table is named by the heading it is under
  let under = '';
  let tables = 0;
  const element =
    (tag: string, after = '') =>
    (inside: string): string =>
      `<${tag}>${inside}</${tag}>${after}`;
  const cell =
    (tag: 'th' | 'td') =>
    (inside: string, meta?: { align?: string | undefined }): string =>
      `<${tag}${meta?.align ? ` class="${meta.align === 'right' ? 'number' : meta.align}"` : ''}>${inside}</${tag}>`;
  const refuse = (what: string) => (): never => {
    throw new Error(`${context.file}: ${what}`);
  };

  // Every text goes through `text` before what is around it is made, so each of these gets HTML
  let html = Bun.markdown
    .render(
      keepKeys(article.join('\n')),
      {
        text: escapeHtml,
        html: (raw) => plain(raw),
        heading: (inside, { level }) => {
          const written = /\s*\{#([\w.-]+)\}\s*$/.exec(inside);
          const title = written ? inside.slice(0, written.index) : inside;
          const text = plain(title);
          if (!written && context.strictIds) throw new Error(`${context.file}: the heading "${text}" has no {#id}`);
          const id = written?.[1] ?? kebab(text);
          if (anchors.has(id)) throw new Error(`${context.file}: two parts of the page have the id "${id}"`);
          anchors.add(id);
          under = text;
          tables = 0;
          if (level === 1) throw new Error(`${context.file}: the page's title is its <h1>: start with ##`);
          if (level === 2 || level === 3) toc.push({ id, text, level });
          return `<h${level} id="${id}">${title} <a class="anchor" href="#${id}" aria-label="Link to: ${escapeHtml(text)}">#</a></h${level}>\n`;
        },
        // What is in a link is made before it. A link holds no link, so its code loses the one to the API
        link: (inside, { href, title }) => {
          links.push(href);
          const outside = /^https?:/.test(href);
          return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ''}${outside ? ' class="outside"' : ''}>${inside.replace(API_LINK, '$1')}</a>`;
        },
        codespan: (text) => {
          const to = context.linkFor(plain(text));
          return !to || to === context.page
            ? `<code>${text}</code>`
            : `<a class="api" href="${to}"><code>${text}</code></a>`;
        },
        table: (inside) => {
          tables++;
          const name = `Table${tables > 1 ? ` ${tables}` : ''}${under ? `: ${under}` : ''}`;
          return `<div class="table-scroll" tabindex="0" role="region" aria-label="${escapeHtml(name)}"><table>${inside}</table></div>\n`;
        },
        thead: element('thead'),
        tbody: element('tbody'),
        tr: element('tr', '\n'),
        th: cell('th'),
        td: cell('td'),
        list: (inside, { ordered, start = 1 }) =>
          ordered ? `<ol${start === 1 ? '' : ` start="${start}"`}>${inside}</ol>\n` : `<ul>${inside}</ul>\n`,
        listItem: element('li', '\n'),
        paragraph: element('p', '\n'),
        blockquote: element('blockquote', '\n'),
        strong: element('strong'),
        emphasis: element('em'),
        strikethrough: element('del'),
        hr: () => '<hr>\n',
        code: refuse('code that is indented is not a block here: use a fence'),
        image: refuse('an image goes in by `::image`, with its size and its text'),
      },
      { autolinks: { url: true } },
    )
    .replaceAll(KEY[0], '<kbd>')
    .replaceAll(KEY[1], '</kbd>');

  // Terms of the glossary show what they mean, the first time a page uses each: in paragraphs, and not in a link
  if (context.terms) {
    html = html.replace(/<(p|li)>([\s\S]*?)<\/\1>/g, (all, tag: string, inside: string) => {
      const parts = inside.split(/(<a [\s\S]*?<\/a>|<code>[\s\S]*?<\/code>|<[^>]+>)/);
      const marked = parts.map((part, index) =>
        index % 2 === 1
          ? part
          : part.replace(context.terms!, (word) => {
              const term = context.term(word);
              if (!term || usedTerms.has(term.id)) return word;
              usedTerms.add(term.id);
              const to = `/docs/reference/glossary#${term.id}`;
              links.push(to);
              return `<a class="term" href="${to}" data-definition="${escapeHtml(term.definition)}">${word}</a>`;
            }),
      );
      return all.length > 0 ? `<${tag}>${marked.join('')}</${tag}>` : all;
    });
  }

  // What the search reads: the text of each section, without code
  for (const piece of html.split(/(?=<h[23] id=")/)) {
    const heading = /^<h[23] id="([^"]+)">([\s\S]*?) <a class="anchor"/.exec(piece);
    const text = plain(piece.replace(/<h[23][\s\S]*?<\/h[23]>/, '').replace(/<!--part-\d+-->/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();
    if (heading) sections.push({ id: heading[1]!, heading: plain(heading[2]!), text });
    else sections[0]!.text = `${text} ${sections[0]!.text}`.trim();
  }

  html = html.replace(/<p>(<!--part-\d+-->)<\/p>/g, '$1');
  // A part may hold a part: a fold with an example in it
  for (let round = 0; round < 3 && /<!--part-\d+-->/.test(html); round++) {
    html = html.replace(/<!--part-\d+-->/g, (key) => htmlParts.get(key) ?? key);
  }
  for (const [, id] of html.matchAll(/\sid="([^"]+)"/g)) anchors.add(id!);
  for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) links.push(href!);

  const markdownTwin = twin
    .join('\n')
    .replace(/ \{#[\w.-]+\}$/gm, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { html, markdown: markdownTwin, toc, anchors, links: [...new Set(links)], examples, sections };
};

/** ```` ```ts file=src/main.ts mark=2-3 unchecked="why" ```` */
const renderFence = (
  info: string,
  code: string,
  context: RenderContext,
  index: number,
): { html: string; markdown: string } => {
  const [language = 'text'] = info.split(/\s/);
  const { options } = parseArguments(info.slice(language.length));
  const fence: CodeFence = { id: `block-${index}`, language, code, options, where: context.file };
  if (language === 'pm' || ['sh', 'bash', 'shell', 'powershell'].includes(language)) return shellBlock(fence);
  if (['ts', 'tsx', 'js', 'jsx', 'typescript', 'vue', 'svelte'].includes(language) && !options['unchecked']) {
    throw new Error(
      `${context.file}: a \`${language}\` block has to be a checked example (\`::static id\`), or say why it is not: unchecked="…"`,
    );
  }
  if (language === 'json') {
    try {
      JSON.parse(code);
    } catch (error) {
      throw new Error(`${context.file}: a JSON block does not parse: ${String(error)}`);
    }
  }
  const title = options['file'] ?? languageLabel(language);
  return {
    html: codeWindow({
      id: fence.id,
      kind: 'static',
      title,
      sides: [
        {
          name: 'code',
          label: title,
          files: [{ name: title, language, code, marked: options['mark'] }],
        },
      ],
    }),
    markdown: `${options['file'] ? `\`${options['file']}\`:\n\n` : ''}\`\`\`${language}\n${code}\n\`\`\``,
  };
};

export { highlight };
