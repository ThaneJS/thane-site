/**
 * What the site's own writing is held to. It reads the Markdown and not the page, so a message has the line to change.
 * Text that comes from Thane's docs keeps its wording and is held to the first two rules alone.
 */
export interface ProseProblem {
  file: string;
  line: number;
  text: string;
}

/** Fillers and stock phrases. One that has a use in its literal sense is not here. */
const PHRASES = [
  'simply',
  'just',
  'easy',
  'easily',
  'obviously',
  'of course',
  'delve',
  'dive into',
  'deep dive into',
  'seamless',
  'seamlessly',
  'leverage',
  'leverages',
  'leveraging',
  'robust',
  'powerful',
  'cutting-edge',
  'game-changer',
  'game changer',
  'blazing',
  'blazingly',
  'effortless',
  'effortlessly',
  'supercharge',
  'unlock',
  'unleash',
  'elevate',
  'empower',
  'empowers',
  'streamline',
  'streamlined',
  'under the hood',
  'at the end of the day',
  'it is worth noting',
  "it's worth noting",
  'worth noting',
  'note that',
  'keep in mind',
  'in today',
  'when it comes to',
  'in order to',
  'best practice',
  'best practices',
  'out of the box',
  'comprehensive',
  'crucial',
  'pivotal',
  'moreover',
  'furthermore',
  'additionally',
  'in conclusion',
  'in summary',
  'let us',
  "let's",
  'we will',
  "we'll",
  'as above',
  'as mentioned',
  'coming soon',
  'lorem ipsum',
  'todo',
  'tbd',
  'and more',
  'a wide range',
  'plethora',
  'myriad',
  'utilize',
  'utilise',
  'world-class',
  'next-level',
  'first-class',
  'magic',
  'magical',
  'magically',
  'rich ecosystem',
  'developer experience',
  'not only',
];
const PHRASE = new RegExp(
  `(?<![\\w-])(${PHRASES.map((one) => one.replace(/[-']/g, '\\$&')).join('|')})(?![\\w-])`,
  'i',
);
/** Words of the American spelling, each with the site's */
const SPELLING: Record<string, string> = {
  color: 'colour',
  colors: 'colours',
  behavior: 'behaviour',
  behaviors: 'behaviours',
  center: 'centre',
  centered: 'centred',
  favorite: 'favourite',
  optimize: 'optimise',
  optimized: 'optimised',
  organize: 'organise',
  organized: 'organised',
  recognize: 'recognise',
  recognized: 'recognised',
  customize: 'customise',
  customized: 'customised',
  initialize: 'initialise',
  initialized: 'initialised',
  minimize: 'minimise',
  serialize: 'serialise',
  serialized: 'serialised',
  license: 'licence',
  catalog: 'catalogue',
  canceled: 'cancelled',
  canceling: 'cancelling',
  labeled: 'labelled',
  analyze: 'analyse',
  gray: 'grey',
  neighbor: 'neighbour',
  artifact: 'artefact',
  summarize: 'summarise',
  localize: 'localise',
  localized: 'localised',
  localization: 'localisation',
  internationalization: 'internationalisation',
  memoize: 'memoise',
  memoized: 'memoised',
};
const AMERICAN = new RegExp(`(?<![\\w-])(${Object.keys(SPELLING).join('|')})(?![\\w-])`, 'i');

const withoutCode = (line: string): string =>
  line
    // A sentence may start with code, so it stands there as a word that starts one
    .replace(/`[^`]*`/g, 'Code')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{#[\w.-]+\}/g, '')
    .replace(/https?:\/\/\S+/g, 'link');

export const checkProse = (
  markdown: string,
  file: string,
  options: { own: boolean; firstLine?: number },
): ProseProblem[] => {
  const problems: ProseProblem[] = [];
  const add = (line: number, text: string): void =>
    void problems.push({ file, line: line + (options.firstLine ?? 1), text });
  let fence = false;
  let drawing = false;
  let paragraph: string[] = [];
  let start = 0;
  const finish = (): void => {
    const text = paragraph.join(' ').replace(/\s+/g, ' ').trim();
    paragraph = [];
    if (!text || !options.own) return;
    const sentences = text.split(/(?<=[.!?])["')\]]*\s+(?=[A-Z0-9"'(\[])/);
    if (sentences.length > 5) add(start, `a paragraph of ${sentences.length} sentences: five at most`);
    for (const sentence of sentences) {
      const words = sentence.split(/\s+/).filter((word) => /\w/.test(word));
      if (words.length > 30) add(start, `a sentence of ${words.length} words, 30 at most: "${sentence.slice(0, 70)}…"`);
    }
  };
  for (const [index, line] of markdown.split('\n').entries()) {
    if (/^\s*(```|~~~)/.test(line)) {
      finish();
      fence = !fence;
      continue;
    }
    if (fence) continue;
    if (line.includes('<svg')) drawing = true;
    if (drawing) {
      if (line.includes('</svg>')) drawing = false;
      finish();
      continue;
    }
    if (/^::/.test(line)) {
      finish();
      continue;
    }
    const text = withoutCode(line);
    if (/[—–]/.test(text)) add(index, 'a long dash: use a full stop, a comma, a colon or brackets');
    if (options.own) {
      const phrase = PHRASE.exec(text);
      if (phrase) add(index, `the phrase "${phrase[1]}": leave it out, or say what is meant`);
      const american = AMERICAN.exec(text);
      if (american) add(index, `"${american[1]}": the site writes ${SPELLING[american[1]!.toLowerCase()]}`);
      if (/\bfoo\b|\bbar\b(?! (chart|at|of|graph))\b.*\bbaz\b/i.test(text)) add(index, 'a placeholder name');
    }
    // A list item, a table row and a heading each stand alone
    if (line.trim() === '' || /^\s*([-*+]|\d+\.)\s|^#|^\||^>/.test(line)) {
      finish();
      start = index;
      if (/^\s*([-*+]|\d+\.)\s/.test(line)) paragraph = [text.replace(/^\s*([-*+]|\d+\.)\s/, '')];
      continue;
    }
    if (paragraph.length === 0) start = index;
    paragraph.push(text);
  }
  finish();
  return problems;
};
