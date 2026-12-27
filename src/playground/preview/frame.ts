/**
 * The page that runs a visitor's app. It is in a frame without `allow-same-origin`, so the browser gives it an origin
 * of its own: it reaches nothing of the site, and has no storage and, in Safari, no history. The app gets its own of
 * each: `window`, `location` and `history` are imported into each module that names them.
 */
import type { FromFrame, Start, ToFrame } from './messages.js';
import { showValue } from './show-value.js';

const tell = (message: FromFrame): void => parent.postMessage(message, '*');
const SITE = new URL(location.href).origin;

// ---- The address

let address = new URL('/', SITE);
let entries: { address: URL; state: unknown }[] = [{ address, state: null }];
let at = 0;
const path = (url: URL): string => url.pathname + url.search + url.hash;
const tellAddress = (): void =>
  tell({ type: 'address', path: path(address), back: at > 0, forward: at < entries.length - 1 });

/** Opens an address as a browser does: the app starts again there, and another site gets a tab */
const open = (to: string | URL): void => {
  const target = new URL(to, address);
  if (target.origin === SITE) tell({ type: 'open', path: path(target) });
  else window.open(target.href, '_blank', 'noopener');
};

const go = (delta: number): void => {
  setTimeout(() => {
    const entry = entries[at + delta];
    if (!entry || delta === 0) return;
    const before = address;
    at += delta;
    address = entry.address;
    tellAddress();
    dispatchEvent(new PopStateEvent('popstate', { state: entry.state }));
    if (before.hash !== address.hash)
      dispatchEvent(new HashChangeEvent('hashchange', { oldURL: before.href, newURL: address.href }));
  });
};

const change = (state: unknown, to: string | URL | null | undefined, add: boolean): void => {
  const next = new URL(to ?? address, address);
  if (next.origin !== SITE) throw new DOMException(`The address ${next.href} is of another site`, 'SecurityError');
  address = next;
  if (add) {
    entries = [...entries.slice(0, at + 1), { address, state: structuredClone(state) }];
    at++;
  } else entries[at] = { address, state: structuredClone(state) };
  tellAddress();
};

const theHistory = {
  scrollRestoration: 'auto',
  get length() {
    return entries.length;
  },
  get state() {
    return entries[at]!.state;
  },
  pushState: (state: unknown, _title: string, to?: string | URL | null) => change(state, to, true),
  replaceState: (state: unknown, _title: string, to?: string | URL | null) => change(state, to, false),
  back: () => go(-1),
  forward: () => go(1),
  go: (delta = 0) => (delta === 0 ? open(address) : go(delta)),
};

const theLocation = {
  assign: open,
  replace: open,
  reload: () => open(address),
  toString: () => address.href,
};
for (const part of ['href', 'protocol', 'host', 'hostname', 'port', 'pathname', 'search', 'hash'] as const) {
  Object.defineProperty(theLocation, part, {
    enumerable: true,
    get: () => address[part],
    set: (value: string) => {
      const next = new URL(address);
      next[part] = part === 'href' ? new URL(value, address).href : value;
      open(next);
    },
  });
}
Object.defineProperty(theLocation, 'origin', { enumerable: true, value: SITE });

const own: Record<string, unknown> = { location: theLocation, history: theHistory, navigation: undefined };
const bound = new Map<unknown, unknown>();
const theWindow: unknown = new Proxy(Object.create(null) as object, {
  get: (_, key) => {
    if (typeof key === 'string' && key in own) return own[key];
    if (key === 'window' || key === 'self' || key === 'globalThis') return theWindow;
    const value: unknown = Reflect.get(window, key, window);
    // `addEventListener` and the like work on the window itself; a class is given as it is
    if (typeof value !== 'function' || value.prototype) return value;
    if (!bound.has(value)) bound.set(value, value.bind(window));
    return bound.get(value);
  },
  set: (_, key, value) => {
    if (key === 'location') open(String(value));
    else Reflect.set(window, key, value, window);
    return true;
  },
  has: (_, key) => key in window,
  deleteProperty: (_, key) => Reflect.deleteProperty(window, key),
});
(globalThis as unknown as { __page: unknown }).__page = {
  window: theWindow,
  location: theLocation,
  history: theHistory,
};

/** A click on a link, and a form that is sent, when the app does not see to them */
const last = <Name extends 'click' | 'submit'>(name: Name, handle: (event: WindowEventMap[Name]) => void): void =>
  // Added as the event starts, so that it comes after every listener of the app, on the window too
  addEventListener(name, () => addEventListener(name, handle, { once: true }), { capture: true });
last('click', (event) => {
  if (event.defaultPrevented || event.button !== 0) return;
  const link = event.composedPath().find((one): one is HTMLAnchorElement => one instanceof HTMLAnchorElement);
  const to = link?.getAttribute('href');
  if (!link || to === null || to === undefined) return;
  const target = new URL(to, address);
  event.preventDefault();
  if (target.origin === SITE && target.hash && path(target).split('#')[0] === path(address).split('#')[0]) {
    change(null, target, true);
    document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView();
  } else open(target);
});
last('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  log('warn', ['The form was sent, and there is no server here. Write @submit.prevent to handle it in the app.']);
});

// ---- The console, and what goes wrong

const log = (level: string, values: unknown[]): void =>
  tell({ type: 'log', level, text: values.map(showValue).join(' ').slice(0, 5000) });
for (const level of ['log', 'info', 'warn', 'error', 'debug'] as const) {
  const original = console[level].bind(console);
  console[level] = (...values: unknown[]) => {
    original(...values);
    log(level, values);
  };
}
console.clear = () => tell({ type: 'clear' });

/** How long the loops of one task may run, in milliseconds */
const LONGEST = 3000;
let turns = 0;
let since = 0;
// A message comes when the task has ended, also in a tab that is not in view, where timers wait
const ended = new MessageChannel();
ended.port1.onmessage = () => (since = 0);
/** Called at each turn of a loop: see `guardLoops` in the compiler */
(globalThis as unknown as { __turn: () => void }).__turn = () => {
  if (++turns % 64 !== 0) return;
  const now = performance.now();
  if (since === 0) {
    since = now;
    ended.port2.postMessage(null);
  } else if (now - since > LONGEST) {
    throw new Error(`A loop ran for ${LONGEST / 1000} seconds without coming to an end, so it was stopped.`);
  }
};

/** The module at each address the browser knows it by */
const named = new Map<string, string>();
const problem = (error: unknown, event?: ErrorEvent): void => {
  // `at setup (blob:http://…/3f2a:12:7)` in Chrome, `setup@blob:…:12:7` in the others
  const [, file = event?.filename, line = event?.lineno, column = event?.colno] =
    [...String((error as Error | undefined)?.stack ?? '').matchAll(/(blob:[^\s()]+?):(\d+):(\d+)/g)].find((match) =>
      named.get(match[1]!)?.startsWith('app:'),
    ) ?? [];
  const module = file ? named.get(file) : undefined;
  tell({
    type: 'problem',
    message: event && error == null ? event.message : showValue(error),
    module: module?.startsWith('app:') ? module : undefined,
    line: line ? Number(line) : undefined,
    column: column ? Number(column) : undefined,
  });
};
window.addEventListener('error', (event) => {
  if (event.error == null && !event.message) return;
  problem(event.error, event);
});
window.addEventListener('unhandledrejection', (event) => problem(event.reason));

// ---- Storage, and the files of `public/`

class Kept {
  readonly #name: 'localStorage' | 'sessionStorage';
  readonly #entries: Map<string, string>;
  constructor(name: 'localStorage' | 'sessionStorage', entries: Record<string, string>) {
    this.#name = name;
    this.#entries = new Map(Object.entries(entries));
  }
  get length() {
    return this.#entries.size;
  }
  key(index: number) {
    return [...this.#entries.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.#entries.get(String(key)) ?? null;
  }
  setItem(key: string, value: string) {
    this.#entries.set(String(key), String(value));
    this.#changed();
  }
  removeItem(key: string) {
    this.#entries.delete(String(key));
    this.#changed();
  }
  clear() {
    this.#entries.clear();
    this.#changed();
  }
  #changed() {
    tell({ type: 'storage', name: this.#name, entries: Object.fromEntries(this.#entries) });
  }
}

const TYPES: Record<string, string> = { json: 'application/json', svg: 'image/svg+xml', css: 'text/css' };
const giveFiles = (files: Record<string, string>): void => {
  const original = window.fetch.bind(window);
  const own = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const asked = input instanceof Request ? input.url : String(input);
    const target = new URL(asked, address);
    if (target.origin !== SITE) return original(input, init);
    init?.signal?.throwIfAborted();
    const text = files[target.pathname];
    if (text === undefined) return new Response('Not found', { status: 404, statusText: 'Not Found' });
    const type = TYPES[target.pathname.split('.').at(-1)!] ?? 'text/plain';
    return new Response(text, { headers: { 'Content-Type': type } });
  };
  window.fetch = own as typeof fetch;
};

// ---- The modules

/** The names of the page that a module uses and does not declare itself */
const pageNames = (code: string): string[] =>
  ['window', 'location', 'history'].filter(
    (name) =>
      new RegExp(`(?<![.\\w$])${name}(?![\\w$]|\\s*:[^:])`).test(code) &&
      !new RegExp(`^(?:export )?(?:const|let|var|class|(?:async )?function\\*?) ${name}\\b`, 'm').test(code) &&
      !new RegExp(`^import [^;]*(?<![\\w$])${name}(?![\\w$])[^;]*from`, 'm').test(code),
  );

/** The newest address of each module of the project */
const newest = new Map<string, string>();
const addressOf = (name: string, code: string): string => {
  const names = pageNames(code);
  // On the first line, so that the lines the browser counts are the module's
  const text = `${names.length > 0 ? `const {${names.join(',')}}=globalThis.__page;` : ''}${code}`;
  const url = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
  named.set(url, name);
  return url;
};

interface Hot {
  running?: string | undefined;
  ran?: (module: string) => void;
}
const hot: Hot = {};
(globalThis as unknown as { __thaneHot: Hot }).__thaneHot = hot;

const start = async (message: Start): Promise<void> => {
  address = new URL(message.path, SITE);
  entries = [{ address, state: null }];
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    Object.defineProperty(window, name, { configurable: true, value: new Kept(name, message.storage[name]) });
  }
  giveFiles(message.files);
  if (message.html === undefined) document.documentElement.style.colorScheme = message.theme;
  else {
    const page = new DOMParser().parseFromString(message.html, 'text/html');
    document.documentElement.lang = page.documentElement.lang;
    document.title = page.title;
    document.head.append(...page.head.querySelectorAll('style'));
    for (const { name, value } of page.body.attributes) document.body.setAttribute(name, value);
    for (const script of page.body.querySelectorAll('script')) script.remove();
    document.body.append(...page.body.childNodes);
  }
  if (message.styles) {
    const sheet = document.createElement('style');
    sheet.textContent = message.styles;
    document.head.append(sheet);
  }

  const imports: Record<string, string> = {};
  for (const [name, code] of Object.entries({ ...message.runtime, ...message.modules })) {
    imports[name] = addressOf(name, code);
    if (name in message.modules) newest.set(name, imports[name]);
  }
  const map = document.createElement('script');
  map.type = 'importmap';
  map.textContent = JSON.stringify({ imports });
  document.head.append(map);
  tellAddress();
  try {
    await import(message.entry);
  } catch (error) {
    problem(error);
  }
  tell({ type: 'started' });
};

/** Runs changed modules again, each with the newest of the ones it imports. The runtime swaps the components in them */
const update = async (modules: Record<string, string>, order: string[]): Promise<void> => {
  try {
    const all = [...Object.keys(modules).filter((name) => !order.includes(name)), ...order];
    for (const name of all) {
      const code = (modules[name] ?? '').replace(/(["'])(app:\/[^"'\n]+)\1/g, (written, quote: string, one: string) =>
        newest.has(one) ? `${quote}${newest.get(one)}${quote}` : written,
      );
      const url = addressOf(name, code);
      newest.set(name, url);
      if (!order.includes(name)) continue;
      const key = name.slice('app:/'.length);
      hot.running = key;
      await import(url);
      hot.ran?.(key);
      hot.running = undefined;
    }
    tell({ type: 'started' });
  } catch {
    tell({ type: 'restart' });
  }
};

addEventListener('message', ({ data, source }: MessageEvent<ToFrame>) => {
  if (source !== parent) return;
  switch (data.type) {
    case 'start':
      return void start(data);
    case 'update':
      return void update(data.modules, data.order);
    case 'go':
      return go(data.delta);
    case 'theme':
      document.documentElement.style.colorScheme = data.theme;
      return;
    case 'ping':
      return tell({ type: 'pong' });
  }
});
tell({ type: 'ready' });
