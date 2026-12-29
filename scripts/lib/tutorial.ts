/**
 * The steps of the tutorial: `content/tutorial/03-lists/02-keys/` holds `step.md` and the project the step starts from
 * (`start/`) and ends with (`answer/`). Files that a step does not change are in both, so that each opens by itself.
 */
import { existsSync, readdirSync } from 'node:fs';
import { checkProject, type Files } from './examples.js';
import { SITE, inTurns, read, readJson } from './paths.js';
import { parsePage, type Page } from './content.js';
import { site } from '../../site.config.js';

export interface TutorialStep {
  /** `/learn/lists/keys` */
  path: string;
  chapter: string;
  chapterTitle: string;
  title: string;
  /** One line: what the reader does here */
  description: string;
  /** What the reader knows after it, as one or two sentences */
  learned: string;
  challenge: boolean;
  /** The code the build prints for the starting files, when the step is about it */
  startFails: string | undefined;
  /** The file that is open first */
  open: string;
  body: string;
  start: Files;
  answer: Files;
  file: string;
}

export interface TutorialChapter {
  id: string;
  title: string;
  description: string;
  steps: TutorialStep[];
}

const TUTORIAL = `${SITE}/content/tutorial`;
const plainName = (folder: string): string => folder.replace(/^\d+-/, '');

const filesIn = (folder: string): Files =>
  Object.fromEntries(
    [...new Bun.Glob('**/*').scanSync(folder)]
      .sort()
      .map((name) => [name.replaceAll('\\', '/'), read(`${folder}/${name}`)]),
  );

export const loadTutorial = (): TutorialChapter[] =>
  (existsSync(TUTORIAL) ? readdirSync(TUTORIAL) : [])
    .filter((name) => existsSync(`${TUTORIAL}/${name}/chapter.json`))
    .sort()
    .map((folder) => {
      const { title, description } = readJson<{ title: string; description: string }>(
        `${TUTORIAL}/${folder}/chapter.json`,
      );
      const id = plainName(folder);
      const steps = readdirSync(`${TUTORIAL}/${folder}`)
        .filter((name) => existsSync(`${TUTORIAL}/${folder}/${name}/step.md`))
        .sort()
        .map((name): TutorialStep => {
          const place = `content/tutorial/${folder}/${name}`;
          const { front, body } = parsePage(read(`${SITE}/${place}/step.md`), `${place}/step.md`);
          const extra = front as typeof front & {
            learned?: string;
            challenge?: boolean;
            startFails?: string;
            open?: string;
          };
          const start = filesIn(`${SITE}/${place}/start`);
          const answer = filesIn(`${SITE}/${place}/answer`);
          if (!extra.learned) throw new Error(`${place}/step.md has no \`learned\``);
          if (!start['main.ts'] || !answer['main.ts'])
            throw new Error(`${place}: start/ and answer/ each need a main.ts`);
          return {
            path: `/learn/${id}/${plainName(name)}`,
            chapter: id,
            chapterTitle: title,
            title: front.title,
            description: front.description,
            learned: extra.learned,
            challenge: extra.challenge ?? false,
            startFails: extra.startFails,
            open:
              extra.open ?? Object.keys(start).find((one) => /(?:^|\/)components\/[^/]+\.ts$/.test(one)) ?? 'main.ts',
            body,
            start,
            answer,
            file: `${place}/step.md`,
          };
        });
      return { id, title, description, steps };
    });

/** The steps as pages of the site: each has its text, and what the reader knows after it */
export const tutorialPages = (chapters: TutorialChapter[]): Page[] =>
  chapters
    .flatMap((chapter) => chapter.steps)
    .map((step, index) => ({
      path: step.path,
      section: 'learn',
      front: {
        title: step.title,
        description: step.description,
        layout: 'lesson',
        kind: 'lesson',
        order: index + 1,
        lesson: { chapter: step.chapterTitle, number: index + 1, challenge: step.challenge },
      },
      body: `${step.body.trim()}\n\n## What you know now {#known}\n\n${step.learned}\n`,
      edit: `${site.source}/edit/${site.branch}/${step.file}`,
      file: step.file,
      // Its prose is read by `bun run check tutorial`, with the line of the step's own file
      generated: true,
    }));

/** Builds what each step starts from and ends with */
export const checkTutorial = async (chapters: TutorialChapter[], only?: string): Promise<string[]> => {
  const problems: string[] = [];
  const steps = chapters.flatMap((chapter) => chapter.steps).filter((step) => !only || step.file.startsWith(only));
  await inTurns(steps, 6, async (step) => {
    const place = step.file.replace(/\/step\.md$/, '');
    if (step.answer[step.open] === undefined || step.start[step.open] === undefined)
      problems.push(`${place}: \`open\` names ${step.open}, which is not in both`);
    if (JSON.stringify(step.start) === JSON.stringify(step.answer))
      problems.push(`${place}: the answer is what the step starts from`);
    const answer = await checkProject(`${place}/answer`.replaceAll('/', '-'), step.answer);
    for (const one of answer) problems.push(`${place}/answer/${one.file}:${one.line}: ${one.code}: ${one.message}`);
    const start = await checkProject(`${place}/start`.replaceAll('/', '-'), step.start);
    const codes = start.map(({ code }) => code);
    if (step.startFails) {
      if (!codes.includes(step.startFails))
        problems.push(`${place}/start should fail with ${step.startFails}, and says ${codes.join(', ') || 'nothing'}`);
    } else
      for (const one of start) problems.push(`${place}/start/${one.file}:${one.line}: ${one.code}: ${one.message}`);
  });
  return problems;
};
