import { computed, defineComponent, html, repeat, signal, untrack, when } from 'thane';
import { navigate, setMeta } from 'thane/router';
import { ArticleText } from '../../components/ArticleText.js';
import type { PageText, SiteData } from '../../models/Page.js';
import { AppPreview } from '../../playground/components/AppPreview.js';
import { BenchEditor } from '../../playground/components/BenchEditor.js';
import { ConsoleView } from '../../playground/components/ConsoleView.js';
import { ProblemList } from '../../playground/components/ProblemList.js';
import { wrapLines } from '../../playground/stores/Settings.js';
import { createWorkbench } from '../../playground/stores/Workbench.js';
import { announce } from '../../stores/Announcement.js';
import { finishStep, learned, type Lesson } from '../services/Lesson.js';
import styles from './LessonView.css';

interface LessonViewProps {
  page: PageText;
  about: SiteData;
  lesson: Lesson;
}

/** A step of the tutorial. Another step is another visit of the page, which mounts this again */
export const LessonView = defineComponent<LessonViewProps>(({ props }) => {
  const { page, about, lesson } = untrack(() => ({ page: props.page, about: props.about, lesson: props.lesson }));
  const bench = createWorkbench(
    { id: page.path, title: page.title, files: lesson.start },
    { opens: lesson.open, key: `learn:${page.path}` },
  );
  const { number, challenge, chapter } = page.lesson!;
  const steps = lesson.chapters.flatMap((one) => one.steps);

  setMeta({
    image: { url: page.image, width: 1200, height: 630, alt: `${page.title}, Thane framework` },
    type: 'article',
    jsonLd: page.structured,
  });

  /** The reader's own code, while the answer shows */
  const own = signal<Record<string, string> | null>(null);
  const shows = signal<'text' | 'code' | 'app'>('text');
  const panel = signal<'problems' | 'console'>('problems');
  /** The file of the step comes first: the others are there to read */
  const names = computed(() =>
    Object.keys(bench.files()).sort((a, b) => Number(b === lesson.open) - Number(a === lesson.open)),
  );
  const problems = computed(() => bench.diagnostics().length);

  const toggleAnswer = () => {
    const mine = own();
    if (mine) {
      bench.replaceAll(mine);
      own(null);
      announce('Your code is back');
      return;
    }
    own(bench.files());
    bench.replaceAll(lesson.answer);
    announce('The answer shows');
  };
  const reset = () => {
    own(null);
    bench.reset();
    announce('The step starts again');
  };
  const chosen = (event: Event) => {
    const step = steps.find(({ path }) => path === (event.currentTarget as HTMLSelectElement).value);
    if (step) navigate(step.path);
  };

  return {
    template: html`
      <main id="main" tabindex="-1" class="shows-${shows()}">
        <div class="switch" role="group" aria-label="What shows">
          <button aria-pressed=${shows() === 'text' ? 'true' : 'false'} @click=${shows('text')}>Text</button>
          <button aria-pressed=${shows() === 'code' ? 'true' : 'false'} @click=${shows('code')}>Code</button>
          <button aria-pressed=${shows() === 'app' ? 'true' : 'false'} @click=${shows('app')}>
            Result ${when(problems() > 0, html`<b>${problems()}</b>`)}
          </button>
        </div>
        <section class="text" aria-label="The step">
          <div class="scroll" tabindex="0" role="region" aria-label="Text of the step">
            <label class="steps">
              <span>Step ${number} of ${steps.length}</span>
              <select @change=${chosen}>
                ${repeat(
                  lesson.chapters,
                  (one) => html`
                    <optgroup label=${one.title}>
                      ${repeat(
                        one.steps,
                        (step) => html`
                          <option value=${step.path} selected=${step.path === page.path}>
                            ${learned().includes(step.path) ? '✓ ' : ''}${step.title}
                          </option>
                        `,
                        { key: 'path' },
                      )}
                    </optgroup>
                  `,
                  { key: 'title' },
                )}
              </select>
            </label>
            <p class="chapter">${chapter}${challenge ? ', a challenge' : ''}</p>
            <h1>${page.title}</h1>
            <p class="goal">${page.description}</p>
            ${ArticleText({ page, terms: about.terms })}
          </div>
          <div class="foot">
            <button class="button small" aria-pressed=${own() ? 'true' : 'false'} @click=${toggleAnswer}>
              ${own() ? 'Back to my code' : 'Show the answer'}
            </button>
            <button class="button small" @click=${reset}>Reset</button>
            <span class="room"></span>
            ${when(
              page.previous,
              (link) => html`<a class="button small" href=${link.href} title=${link.title}>Previous</a>`,
            )}
            ${when(
              page.next,
              (link) => html`
                <a class="button small primary" href=${link.href} title=${link.title} @click=${finishStep(page.path)}
                  >Next</a
                >
              `,
              html`
                <a
                  class="button small primary"
                  href="/examples/basic-store"
                  title="The basic store"
                  @click=${finishStep(page.path)}
                  >Finish</a
                >
              `,
            )}
          </div>
        </section>
        <section class="code" aria-label="Code">
          <div class="tabs" role="group" aria-label="Files of the step">
            ${repeat(
              names(),
              (name) => html`
                <button aria-pressed=${name === bench.active() ? 'true' : 'false'} @click=${bench.open(name)}>
                  ${name.replace('src/', '')}
                </button>
              `,
              { key: (name) => name },
            )}
          </div>
          ${BenchEditor({ bench, wrap: wrapLines() })}
        </section>
        <section class="result" aria-label="Result">
          ${AppPreview({ bench, title: page.title })}
          <div class="panel-tabs" role="group" aria-label="Panel">
            <button aria-pressed=${panel() === 'problems' ? 'true' : 'false'} @click=${panel('problems')}>
              Problems ${when(problems() > 0, html`<b>${problems()}</b>`)}
            </button>
            <button aria-pressed=${panel() === 'console' ? 'true' : 'false'} @click=${panel('console')}>
              Console ${when(bench.lines().length > 0, html`<b>${bench.lines().length}</b>`)}
            </button>
          </div>
          <div class="panel" tabindex="0" role="region" aria-label="Panel">
            ${when(panel() === 'problems', html`<div>${ProblemList({ bench })}</div>`, html`<div>${ConsoleView({ bench })}</div>`)}
          </div>
        </section>
      </main>
    `,
    styles,
  };
});
