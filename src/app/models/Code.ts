/** What a code window shows. The code itself stands between the window's tags, one block for each file of each side */

export interface CodeFile {
  name: string;
  lines: number;
  /** The lines that are other in the version beside it, from 1 */
  added?: number[];
  removed?: number[];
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
  diagnostics?: CodeDiagnostic[];
}

export interface CodeWindowData {
  /** The example's id, or the block's own on its page */
  id: string;
  /** The element's id on the page, for a link to it: the same, unless it is given */
  anchor?: string;
  kind: 'live' | 'error' | 'change' | 'static' | 'compare' | 'compiled';
  title: string;
  sides: CodeSide[];
  run?: 'click';
  height?: number;
  /** Long lines are wrapped from the start, where the window has little room */
  wrapped?: boolean;
  /** It opens in the playground, and has a page of its own */
  shared?: boolean;
}
