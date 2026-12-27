/** `node:path` for a worker: POSIX paths, as the compiler's own files are named there */
const normalise = (path: string): string => {
  const absolute = path.startsWith('/');
  const parts: string[] = [];
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..' && parts.length > 0 && parts.at(-1) !== '..') parts.pop();
    else if (part !== '..' || !absolute) parts.push(part);
  }
  return (absolute ? '/' : '') + parts.join('/') || (absolute ? '/' : '.');
};

export const sep = '/';
export const delimiter = ':';
export const normalize = normalise;
export const isAbsolute = (path: string): boolean => path.startsWith('/');
export const join = (...parts: string[]): string => normalise(parts.filter(Boolean).join('/'));

export const resolve = (...parts: string[]): string => {
  let path = '';
  for (const part of parts.reverse()) {
    if (!part) continue;
    path = path ? `${part}/${path}` : part;
    if (part.startsWith('/')) return normalise(path);
  }
  return normalise(`/app/${path}`);
};

export const dirname = (path: string): string => {
  const at = path.replace(/\/+$/, '').lastIndexOf('/');
  return at === -1 ? '.' : at === 0 ? '/' : path.slice(0, at);
};

export const basename = (path: string, extension = ''): string => {
  const name = path.replace(/\/+$/, '').slice(path.replace(/\/+$/, '').lastIndexOf('/') + 1);
  return extension && name !== extension && name.endsWith(extension) ? name.slice(0, -extension.length) : name;
};

export const extname = (path: string): string => {
  const name = basename(path);
  const at = name.lastIndexOf('.');
  return at <= 0 ? '' : name.slice(at);
};

export const relative = (from: string, to: string): string => {
  const a = resolve(from).split('/').filter(Boolean);
  const b = resolve(to).split('/').filter(Boolean);
  let same = 0;
  while (same < a.length && same < b.length && a[same] === b[same]) same++;
  return [...a.slice(same).map(() => '..'), ...b.slice(same)].join('/');
};

export const parse = (path: string) => {
  const base = basename(path);
  const ext = extname(path);
  return {
    root: isAbsolute(path) ? '/' : '',
    dir: dirname(path),
    base,
    ext,
    name: base.slice(0, base.length - ext.length),
  };
};

const path = { sep, delimiter, normalize, isAbsolute, join, resolve, dirname, basename, extname, relative, parse };
export const posix = path;
export default { ...path, posix };
