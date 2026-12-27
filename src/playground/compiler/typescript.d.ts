import type { API } from 'typescript/sync';

/** What `build.ts` adds to Thane's own module when it bundles the worker */
declare module 'thane-compiler/typescript.js' {
  export const transpile: (fileName: string, text: string) => string;
  export const askTypeScript: <T>(use: (api: API) => T) => T;
}
