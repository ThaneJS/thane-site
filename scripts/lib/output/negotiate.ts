/**
 * Which file answers a request, as the host does it: a page by its address without an ending, and the page's Markdown for
 * whoever asks for `text/markdown`. `functions/_middleware.ts` asks this, on the host and in `scripts/serve.ts`.
 */
export const wantsMarkdown = (accept: string | null): boolean => {
  if (!accept) return false;
  const weight = (type: string): number => {
    for (const part of accept.split(',')) {
      const [name = '', ...parameters] = part.trim().split(';');
      if (name.trim().toLowerCase() !== type) continue;
      const q = parameters.map((one) => /^\s*q=([\d.]+)/.exec(one)?.[1]).find(Boolean);
      return q === undefined ? 1 : Number(q);
    }
    return 0;
  };
  const markdown = Math.max(weight('text/markdown'), weight('text/x-markdown'));
  return markdown > 0 && markdown >= weight('text/html');
};

/** The address of a page's Markdown, or nothing for an address that is a file */
export const markdownOf = (pathname: string): string | undefined => {
  if (/\.\w+$/.test(pathname)) return undefined;
  const plain = pathname.replace(/\/+$/, '');
  return plain === '' ? '/index.md' : `${plain}.md`;
};
