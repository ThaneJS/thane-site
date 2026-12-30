import { css, defineComponent, html, repeat } from 'thane';
import { createHistory } from '../stores/History.js';

const COLUMNS = 8;

export const Quilt = defineComponent(() => {
  const quilt = createHistory<boolean[]>(Array.from({ length: COLUMNS * 4 }, () => false));
  const turn = (index: number) => quilt.write(quilt.value().map((on, at) => (at === index ? !on : on)));
  const keys = (event: KeyboardEvent) => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return;
    event.preventDefault();
    if (event.shiftKey) quilt.redo();
    else quilt.undo();
  };

  return {
    template: html`
      <section aria-label="Quilt" @keydown=${keys}>
        <p class="bar">
          <button class="quiet" disabled=${!quilt.canUndo()} @click=${quilt.undo}>Undo</button>
          <button class="quiet" disabled=${!quilt.canRedo()} @click=${quilt.redo}>Redo</button>
        </p>
        <div class="patches">
          ${repeat(
            quilt.value(),
            (on, index) => html`
              <button
                class:on=${on}
                aria-pressed=${on}
                aria-label="Row ${Math.floor(index / COLUMNS) + 1}, column ${(index % COLUMNS) + 1}"
                @click=${turn(index)}
              ></button>
            `,
          )}
        </div>
      </section>
    `,
    styles: css`
      .bar {
        display: flex;
        gap: 8px;
      }
      .patches {
        display: grid;
        grid-template-columns: repeat(8, 40px);
        gap: 4px;
      }
      .patches button {
        height: 40px;
        padding: 0;
        border-color: var(--line);
        background: var(--panel);
      }
      .patches .on {
        background: conic-gradient(var(--accent) 25%, var(--good) 0 50%, var(--accent) 0 75%, var(--good) 0);
      }
    `,
  };
});
