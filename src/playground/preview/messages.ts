/** What the playground and the page in its frame tell each other */

export interface Start {
  type: 'start';
  /** Thane's runtime, and the project's modules, by the names an import map gives them */
  runtime: Record<string, string>;
  modules: Record<string, string>;
  entry: string;
  /** The project's `index.html`, when it has one */
  html: string | undefined;
  /** The look of a plain page, for a project without one of its own */
  styles: string | undefined;
  /** The project's `public/` files, by their address */
  files: Record<string, string>;
  /** Where the app opens */
  path: string;
  /** What the app stored before it was started again */
  storage: Record<'localStorage' | 'sessionStorage', Record<string, string>>;
  theme: 'light' | 'dark';
}

export type ToFrame =
  | Start
  /** Runs changed modules again in the open page, which keeps its state */
  | { type: 'update'; modules: Record<string, string>; order: string[] }
  | { type: 'go'; delta: number }
  | { type: 'theme'; theme: 'light' | 'dark' }
  | { type: 'ping' };

export interface RuntimeProblem {
  message: string;
  /** Where the browser says it happened: a module, and a place in its compiled code */
  module: string | undefined;
  line: number | undefined;
  column: number | undefined;
}

export type FromFrame =
  | { type: 'ready' }
  | { type: 'started' }
  | { type: 'pong' }
  | { type: 'log'; level: string; text: string }
  | { type: 'clear' }
  | ({ type: 'problem' } & RuntimeProblem)
  | { type: 'address'; path: string; back: boolean; forward: boolean }
  /** The app opens another address of its own as a browser would: it starts again there */
  | { type: 'open'; path: string }
  | { type: 'storage'; name: 'localStorage' | 'sessionStorage'; entries: Record<string, string> }
  /** An update did not work in the open page */
  | { type: 'restart' };
