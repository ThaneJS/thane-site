/** What a code window shows. The code itself is in the page's `<pre>` elements, so that it is there without a script. */

export interface CodeFile {
  name: string;
  label: string;
  lines: number;
}

export interface CodeDiagnostic {
  severity: string;
  code: string;
  message: string;
  file: string | null;
  line: number | null;
  column: number | null;
  sourceLine: string | null;
  fix: string | null;
}

export interface CodeSide {
  name: string;
  label: string;
  files: CodeFile[];
  /** The address of the module that runs it, or of the page it runs on in a frame */
  module?: string;
  frame?: string;
  /** What it ships, compressed */
  gzip?: number;
  bytes?: number;
  diagnostics?: CodeDiagnostic[];
}

export interface CodeWindowData {
  /** The example's id, or the block's own on its page */
  id: string;
  kind: 'live' | 'error' | 'change' | 'static' | 'compare' | 'compiled';
  title: string;
  sides: CodeSide[];
  run?: 'click';
  height?: number;
  /** Long lines are wrapped from the start, where the window has little room */
  wrapped?: boolean;
  /** It opens in the playground, and has a page of its own */
  shared?: boolean;
  /** What to call the way from the first side to the second */
  apply?: string;
}

export interface ShellData {
  id: string;
  title: string;
  variants: string[];
}
