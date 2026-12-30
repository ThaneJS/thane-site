import { action, batch, defineComponent, html, repeat, signal, when } from 'thane';
import styles from './DeviceRun.css';

interface Row {
  id: number;
  label: string;
}

const WORDS = ['red', 'quiet', 'long', 'small', 'bright', 'square', 'plain', 'early'];
const THINGS = ['table', 'river', 'lamp', 'coat', 'engine', 'letter', 'garden', 'bridge'];
let nextId = 1;
const makeRows = (count: number): Row[] =>
  Array.from({ length: count }, () => ({
    id: nextId++,
    label: `${WORDS[(nextId * 7) % WORDS.length]!} ${THINGS[(nextId * 13) % THINGS.length]!}`,
  }));

/** Thane at work in the visitor's own browser, with each step timed. It times Thane alone. */
export const DeviceRun = defineComponent(() => {
  const rows = signal<Row[]>([]);
  const times = signal<{ step: string; ms: number }[]>([]);

  const run = action(async (count: number) => {
    /** The time from the write to the frame the browser has painted it in */
    const time = async (step: string, change: () => void) => {
      await new Promise((painted) => requestAnimationFrame(() => setTimeout(painted)));
      const started = performance.now();
      change();
      await new Promise((painted) => requestAnimationFrame(() => setTimeout(painted)));
      times([...times(), { step, ms: performance.now() - started }]);
    };

    batch(() => {
      times([]);
      rows([]);
    });
    const name = count.toLocaleString('en-GB');
    await time(`Create ${name} rows`, () => rows(makeRows(count)));
    await time('Change every tenth row', () =>
      rows(rows().map((row, index) => (index % 10 === 0 ? { ...row, label: `${row.label} !` } : row))),
    );
    await time('Swap two rows', () => {
      const next = [...rows()];
      [next[1], next[998]] = [next[998]!, next[1]!];
      rows(next);
    });
    await time(`Clear ${name} rows`, () => rows([]));
  });

  return {
    template: html`
      <div class="device">
        <p class="device-bar">
          <button class="button primary" disabled=${run.pending()} @click=${run(1000)}>Run 1,000 rows</button>
          <button class="button" disabled=${run.pending()} @click=${run(10_000)}>Run 10,000 rows</button>
        </p>
        <ul class="device-times" aria-live="polite">
          ${repeat(times(), (one) => html`<li><span>${one.step}</span> <b>${one.ms.toFixed(1)} ms</b></li>`, {
            key: 'step',
            empty: html`<li class="none">Each step is timed in this page, from the write to the paint.</li>`,
          })}
        </ul>
        ${when(run.error(), (error) => html`<p role="alert">The run stopped: ${error.message}</p>`)}
        ${when(
          rows().length > 0,
          html`
            <div class="device-rows" aria-hidden="true">
              <table>
                <tbody>
                  ${repeat(rows(), (row) => html`<tr><td>${row.id}</td><td>${row.label}</td></tr>`, { key: 'id' })}
                </tbody>
              </table>
            </div>
          `,
        )}
      </div>
    `,
    styles,
  };
});
