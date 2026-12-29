import { action, computed, defineComponent, html, onCleanup, ref, repeat, signal, untrack, when } from 'thane';
import { announce } from '../../stores/Announcement.js';
import { pressAgain } from '../../services/EarlyPress.js';
import { CopyButton } from '../../components/CopyButton.js';
import { AppPreview } from './AppPreview.js';
import { BenchEditor } from './BenchEditor.js';
import { CommandPalette, type Command } from './CommandPalette.js';
import { CompiledCode } from './CompiledCode.js';
import { ConsoleView } from './ConsoleView.js';
import { ExamplePicker } from './ExamplePicker.js';
import { FileExplorer } from './FileExplorer.js';
import { canFormat, formatFile } from '../services/Format.js';
import styles from './PlaygroundShell.css';
import { PlaygroundSettings } from './PlaygroundSettings.js';
import { ProblemList } from './ProblemList.js';
import { downloadProject, projectAsMarkdown, shareLink, type Project } from '../services/Project.js';
import { bottomHeight, sideWidth, textSize, viewWidth, wrapLines } from '../stores/Settings.js';
import { SplitHandle } from './SplitHandle.js';
import { createWorkbench } from '../stores/Workbench.js';

type Side = 'files' | 'examples' | 'settings';
type Bottom = 'problems' | 'console' | 'output' | 'compiled';

const VERSION = import.meta.env.THANE_SITE_VERSION ?? '';

/** What a tab says: the file with the folder of its kind, since `pages/Teas.ts` and `stores/Teas.ts` share a name */
const tabName = (file: string): string =>
  file
    .replace(/^src\/(?:app\/)?/, '')
    .split('/')
    .slice(-2)
    .join('/');

/** The playground: files, code, the running app, and what the build and the app say */
export const PlaygroundShell = defineComponent<{ project: Project }>(({ props }) => {
  // Another project is another visit of the page, which mounts this again
  const project = untrack(() => props.project);
  const bench = createWorkbench(project);

  const side = signal<Side | null>(window.innerWidth > 900 ? 'files' : null);
  const bottom = signal<Bottom | null>(window.innerWidth > 900 ? 'problems' : null);
  /** The two buttons can be pressed before the script is there, as the page comes with them */
  const choice = ref<HTMLElement>();
  /** On a narrow screen one of the two shows */
  const shows = signal<'code' | 'app'>('code');
  const palette = signal<'commands' | 'files' | null>(null);

  const problems = computed(() => bench.diagnostics().length);
  const crumbs = computed(() => bench.active().split('/').join(' / '));
  const built = computed(() => {
    const result = bench.result();
    return result ? `${Math.round(result.stats.ms)} ms` : '';
  });
  const ships = computed(() => {
    const all = bench.shipped();
    return all ? `${(all.gzip / 1000).toFixed(1)} KB of your code` : '';
  });
  const files = computed((): Command[] =>
    Object.keys(bench.files()).map((name) => ({ label: name, run: () => bench.open(name) })),
  );

  const toggleSide = (next: Side) => side(side() === next ? null : next);
  const toggleBottom = (next: Bottom) => bottom(bottom() === next ? null : next);

  const format = action(async () => {
    const file = bench.active();
    if (!canFormat(file)) return;
    const before = bench.files()[file]!;
    const text = await formatFile(file, bench.files());
    // What was typed meanwhile stays
    if (bench.files()[file] === before && text !== before) bench.replaceAll({ ...bench.files(), [file]: text });
    announce('Formatted');
  });
  const download = action(async () => downloadProject(bench.project()));
  const reset = () => {
    if (!bench.edited() || !confirm('Go back to the original? What you changed is lost.')) return;
    bench.reset();
    announce('The project is as it was');
  };
  const share = async (): Promise<string> => {
    const [kind, id] = project.id.split(':');
    if (!bench.edited() && id) return `${location.origin}/playground?${kind}=${id}`;
    return shareLink(bench.project());
  };
  const forAgent = () =>
    projectAsMarkdown(
      bench.project(),
      bench
        .diagnostics()
        .map((one) => `${one.file}:${one.line}: ${one.code} ${one.message}${one.fix ? ` Fix: ${one.fix}` : ''}`),
    );

  const commands: Command[] = [
    { label: 'Go to file', keys: 'Ctrl P', run: () => palette('files') },
    { label: 'Build now', keys: 'Ctrl S', run: bench.buildNow },
    { label: 'Format the open file', keys: 'Shift Alt F', run: format },
    { label: 'Show the files', keys: 'Ctrl Shift E', run: () => side('files') },
    { label: 'Show the examples', run: () => side('examples') },
    { label: 'Show the settings', run: () => side('settings') },
    { label: 'Show or hide the side bar', keys: 'Ctrl B', run: () => side(side() ? null : 'files') },
    { label: 'Show the problems', keys: 'Ctrl Shift M', run: () => bottom('problems') },
    { label: 'Show the console', keys: 'Ctrl `', run: () => bottom('console') },
    { label: 'Show the build output', run: () => bottom('output') },
    { label: 'Show the compiled code', run: () => bottom('compiled') },
    { label: 'Show or hide the panel', keys: 'Ctrl J', run: () => bottom(bottom() ? null : 'problems') },
    { label: 'Wrap long lines, or not', keys: 'Alt Z', run: () => wrapLines(!wrapLines()) },
    { label: 'Download the project as a zip', run: download },
    { label: 'Reset to the original', run: reset },
  ];

  const pressed = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    const control = event.ctrlKey || event.metaKey;
    const run =
      key === 'f1' || (control && event.shiftKey && key === 'p')
        ? () => palette('commands')
        : control && !event.shiftKey && key === 'p'
          ? () => palette('files')
          : control && key === 's'
            ? bench.buildNow
            : control && !event.shiftKey && key === 'b'
              ? () => side(side() ? null : 'files')
              : control && !event.shiftKey && key === 'j'
                ? () => bottom(bottom() ? null : 'problems')
                : control && event.key === '`'
                  ? () => toggleBottom('console')
                  : control && event.shiftKey && key === 'e'
                    ? () => side('files')
                    : control && event.shiftKey && key === 'm'
                      ? () => toggleBottom('problems')
                      : event.altKey && event.shiftKey && event.code === 'KeyF'
                        ? format
                        : event.altKey && !control && event.code === 'KeyZ'
                          ? () => wrapLines(!wrapLines())
                          : undefined;
    if (!run) return;
    event.preventDefault();
    void run();
  };

  return {
    template: html`
      <main id="main" tabindex="-1" class:show-app=${shows() === 'app'} style="--editor-size: ${textSize()}px">
        <div class="top">
          <h1>${project.title} <span class="visually-hidden">in the playground</span></h1>
          ${when(
            bench.edited(),
            html`<button class="button small" title="Back to the original" @click=${reset}>
              <i class="icon i-reset"></i> <span>Reset to original</span>
            </button>`,
          )}
          <div class="switch" id="what-shows" data-island="playground" role="group" aria-label="What shows" ${choice}>
            <button aria-pressed=${shows() === 'code' ? 'true' : 'false'} @click=${shows('code')}>Code</button>
            <button aria-pressed=${shows() === 'app' ? 'true' : 'false'} @click=${shows('app')}>Preview</button>
          </div>
          <div class="actions">
            ${CopyButton({ text: share, label: 'Share: copy a link that holds this project', word: 'Share', icon: 'link', look: 'button small' })}
            ${CopyButton({ text: forAgent, label: 'Copy for an agent: the whole project as Markdown', word: 'Copy for an agent', icon: 'agent', look: 'button small' })}
            <button class="button small" title="Download a zip that runs with bun run dev" @click=${download}>
              <i class="icon i-download"></i> <span>Download</span>
            </button>
          </div>
        </div>
        <div
          class="body"
          class:with-side=${side() !== null}
          class:with-bottom=${bottom() !== null}
          style="--side: ${sideWidth()}px; --view: ${viewWidth()}%; --bottom: ${bottomHeight()}px"
        >
          <div class="rail" role="group" aria-label="Side bar">
            <button
              title="Files"
              aria-label="Files"
              aria-pressed=${side() === 'files' ? 'true' : 'false'}
              @click=${toggleSide('files')}
            >
              <i class="icon i-files"></i>
            </button>
            <button
              title="Examples"
              aria-label="Examples"
              aria-pressed=${side() === 'examples' ? 'true' : 'false'}
              @click=${toggleSide('examples')}
            >
              <i class="icon i-grid"></i>
            </button>
            <button
              title="Settings"
              aria-label="Settings"
              aria-pressed=${side() === 'settings' ? 'true' : 'false'}
              @click=${toggleSide('settings')}
            >
              <i class="icon i-settings"></i>
            </button>
          </div>
          <div class="side" hidden=${side() === null}>
            ${when(side() === 'files', html`<div>${FileExplorer({ bench })}</div>`)}
            ${when(side() === 'examples', html`<div>${ExamplePicker({ open: project.id })}</div>`)}
            ${when(side() === 'settings', html`<div>${PlaygroundSettings({})}</div>`)}
          </div>
          <div class="handle-side" hidden=${side() === null}>
            ${SplitHandle({ label: 'Width of the side bar', direction: 'x', size: sideWidth, min: 150, max: 480, scale: () => 1 })}
          </div>
          <section class="code" aria-label="Code">
            <div class="tabs" role="group" aria-label="Open files">
              ${repeat(
                bench.tabs(),
                (name) => html`
                  <span class="tab" class:active=${name === bench.active()}>
                    <button
                      title=${name}
                      aria-pressed=${name === bench.active() ? 'true' : 'false'}
                      @click=${bench.open(name)}
                    >
                      ${tabName(name)}
                    </button>
                    <button
                      class="close"
                      aria-label="Close ${name}"
                      hidden=${bench.tabs().length < 2}
                      @click=${bench.close(name)}
                    >
                      <i class="icon i-close"></i>
                    </button>
                  </span>
                `,
                { key: (name) => name },
              )}
            </div>
            <p class="crumbs">${crumbs()}</p>
            ${BenchEditor({ bench, wrap: wrapLines() })}
          </section>
          <div class="handle-view">
            ${SplitHandle({ label: 'Width of the preview', direction: 'x', size: viewWidth, min: 20, max: 75, scale: () => -100 / Math.max(300, window.innerWidth - sideWidth()) })}
          </div>
          <section class="view" aria-label="Preview">${AppPreview({ bench, title: project.title })}</section>
          <div class="handle-bottom" hidden=${bottom() === null}>
            ${SplitHandle({ label: 'Height of the panel', direction: 'y', size: bottomHeight, min: 90, max: 600, scale: () => -1 })}
          </div>
          <section class="bottom" aria-label="Problems and output">
            <div class="bottom-tabs" role="group" aria-label="Panel">
              <button aria-pressed=${bottom() === 'problems' ? 'true' : 'false'} @click=${toggleBottom('problems')}>
                Problems ${when(problems() > 0, html`<b>${problems()}</b>`)}
              </button>
              <button aria-pressed=${bottom() === 'console' ? 'true' : 'false'} @click=${toggleBottom('console')}>
                Console ${when(bench.lines().length > 0, html`<b>${bench.lines().length}</b>`)}
              </button>
              <button aria-pressed=${bottom() === 'output' ? 'true' : 'false'} @click=${toggleBottom('output')}
                >Build output</button
              >
              <button aria-pressed=${bottom() === 'compiled' ? 'true' : 'false'} @click=${toggleBottom('compiled')}
                >Compiled code</button
              >
              ${when(
                bottom() === 'console' && bench.lines().length > 0,
                html`<button class="clear" @click=${bench.lines([])}>Clear</button>`,
              )}
            </div>
            <div class="panel" hidden=${bottom() === null} tabindex="0" role="region" aria-label="Panel">
              ${when(bottom() === 'problems', html`<div>${ProblemList({ bench })}</div>`)}
              ${when(bottom() === 'console', html`<div>${ConsoleView({ bench })}</div>`)}
              ${when(bottom() === 'output', html`<pre class="output">${bench.output().join('\n')}</pre>`)}
              ${when(bottom() === 'compiled', html`<div>${CompiledCode({ bench })}</div>`)}
            </div>
          </section>
        </div>
        <div class="status">
          <button @click=${toggleBottom('problems')}>
            <span class=${problems() > 0 ? 'dot bad' : 'dot'}></span>
            ${problems() === 0 ? 'No problems' : problems() === 1 ? '1 problem' : `${problems()} problems`}
          </button>
          <span title="How long the last build took">${bench.isBuilding() ? 'Building' : built()}</span>
          <span class="wide" title="Compressed, without Thane's runtime">${ships()}</span>
          <span class="wide" role="status">${format.error() || download.error() ? 'That did not work' : ''}</span>
          <a href="/docs/project/releases">Thane ${VERSION}</a>
        </div>
        ${when(
          palette(),
          (which) =>
            html`<div
              >${CommandPalette({
                label: which === 'files' ? 'Go to file' : 'What to do',
                commands: which === 'files' ? files() : commands,
                close: () => palette(null),
              })}</div
            >`,
        )}
      </main>
    `,
    styles,
    onMount: () => {
      pressAgain(choice.el, choice.el);
      window.addEventListener('keydown', pressed);
      onCleanup(() => window.removeEventListener('keydown', pressed));
    },
  };
});
