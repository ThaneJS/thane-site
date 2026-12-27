/**
 * `_headers` and `_redirects` as data. The host applies the two files to what it serves by itself, and not to what a
 * function answers, so the build writes them once more as `_host.json`, which `functions/_middleware.ts` goes by.
 */
export interface HeaderRule {
  /** The addresses it is for, with `*` for any text */
  path: string;
  set: [name: string, value: string][];
  /** Headers of the rules before that this one takes away */
  drop: string[];
}
export interface HostRules {
  headers: HeaderRule[];
  /** By address. The status 200 answers with another file, at the same address */
  redirects: Record<string, { to: string; status: number }>;
}

export const readHostRules = (headers: string, redirects: string): HostRules => {
  const rules: HeaderRule[] = [];
  for (const line of headers.split('\n')) {
    const text = line.trim();
    if (text === '' || text.startsWith('#')) continue;
    if (!/^\s/.test(line)) rules.push({ path: text, set: [], drop: [] });
    else if (text.startsWith('!')) rules.at(-1)!.drop.push(text.slice(1).trim());
    else {
      const at = text.indexOf(':');
      rules.at(-1)!.set.push([text.slice(0, at).trim(), text.slice(at + 1).trim()]);
    }
  }
  return {
    headers: rules,
    redirects: Object.fromEntries(
      redirects
        .split('\n')
        .filter(Boolean)
        .map((line) => line.split(' ') as [string, string, string])
        .map(([from, to, status]) => [from, { to, status: Number(status) }]),
    ),
  };
};

/** Whether an address is one of a pattern, where `*` stands for any text */
export const isUnder = (pathname: string, pattern: string): boolean =>
  new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*')}$`).test(pathname);

/** Puts the headers of an address into an answer. One that is there already is written again, and not doubled */
export const applyHeaders = (headers: Headers, pathname: string, rules: readonly HeaderRule[]): void => {
  for (const { path, set, drop } of rules) {
    if (!isUnder(pathname, path)) continue;
    for (const name of drop) headers.delete(name);
    for (const [name, value] of set) headers.set(name, value);
  }
};
