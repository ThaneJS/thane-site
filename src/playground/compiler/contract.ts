/** The compile contract of the playground: whoever satisfies it can stand behind the interface */

/** A diagnostic, in the shape of `thane check --json` */
export interface CompileDiagnostic {
  /** `THANE417`, a type error's `TS2322`, or `BUILD` */
  code: string;
  severity: 'error' | 'warning';
  file: string | null;
  /** Both count from 1 */
  line: number | null;
  column: number | null;
  message: string;
  fix: string | null;
  docs: string | null;
}

export interface CompileOptions {
  /** The file the app starts from (default: `src/main.ts`) */
  entry?: string;
  /** Write templates and stylesheets as a production build does */
  minify?: boolean;
  /** Keep the values of signals from one build to the next, as `thane dev` does: the page then runs `update` */
  hot?: boolean;
  /** Another project than the last one: nothing of it is kept */
  fresh?: boolean;
}

export interface CompileStats {
  /** Milliseconds the build took */
  ms: number;
  /** Bytes of the project's compiled modules, and the same after gzip */
  bytes?: number;
  gzip?: number;
}

export interface CompileResult {
  ok: boolean;
  /** The module the page starts, as `modules` names it */
  entry: string;
  /** JavaScript modules by name (`app:/src/main.ts`): imports name one another, or `thane` */
  modules: Record<string, string>;
  /** What the compiler made of each source, before its types are taken out */
  compiled: Record<string, string>;
  diagnostics: CompileDiagnostic[];
  stats: CompileStats;
  /**
   * With `hot`: the modules an open page runs again to have the changes, in their order. `null` when the page has to
   * start again
   */
  update?: string[] | null;
}

/** `compile(files, options) -> { modules, diagnostics, stats }`, wherever it runs */
export type Compile = (files: Record<string, string>, options?: CompileOptions) => Promise<CompileResult>;

export interface Completion {
  name: string;
  /** What sort of thing it is: the editor shows a sign for each */
  kind:
    | 'variable'
    | 'constant'
    | 'function'
    | 'method'
    | 'property'
    | 'class'
    | 'interface'
    | 'type'
    | 'enum'
    | 'namespace'
    | 'keyword'
    | 'text';
  /** Of the project or of the value that is asked: listed before what the browser has */
  near: boolean;
}

/** `from` is where the word starts that an item takes the place of */
export interface Completions {
  from: number;
  items: Completion[];
}

export interface Description {
  from: number;
  to: number;
  text: string;
}

export interface Place {
  file: string;
  position: number;
}

/** What a project's own code is when it is built for visitors: it can be read, and its size is that of the short form */
export interface Shipped {
  code: Record<string, string>;
  bytes: number;
  gzip: number;
}

/** The questions of the interface, and what each is answered with */
export interface Questions {
  load: { put: { files: Record<string, string> }; get: true };
  compile: { put: { files: Record<string, string>; options?: CompileOptions }; get: CompileResult };
  ship: { put: { files: Record<string, string> }; get: Shipped | null };
  complete: { put: { file: string; text: string; position: number }; get: Completions };
  describe: { put: { file: string; text: string; position: number }; get: Description | null };
  definition: { put: { file: string; text: string; position: number }; get: Place | null };
}
export type Ask = { [Name in keyof Questions]: { ask: Name } & Questions[Name]['put'] }[keyof Questions];
