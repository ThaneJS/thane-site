import { computed, defineComponent, html, ref, repeat, signal, when } from 'thane';
import styles from './file-explorer.component.css';
import { nameProblem } from './project.service.js';
import type { Workbench } from './workbench.js';

interface Row {
  /** The path of the file, or of the folder with a slash at its end */
  path: string;
  label: string;
  depth: number;
  folder: boolean;
}

/** The files as a tree. A folder shows where its first file is, so the order is the reader's to change */
const rowsOf = (names: string[]): Row[] => {
  const rows: Row[] = [];
  const walk = (inside: string, depth: number): void => {
    const seen = new Set<string>();
    for (const name of names) {
      if (!name.startsWith(inside)) continue;
      const rest = name.slice(inside.length);
      const at = rest.indexOf('/');
      if (at === -1) rows.push({ path: name, label: rest, depth, folder: false });
      else {
        const folder = inside + rest.slice(0, at + 1);
        if (seen.has(folder)) continue;
        seen.add(folder);
        rows.push({ path: folder, label: rest.slice(0, at), depth, folder: true });
        walk(folder, depth + 1);
      }
    }
  };
  walk('', 0);
  return rows;
};

/** The files of the project: open, add, rename, delete, and put in another order */
export const FileExplorer = defineComponent<{ bench: Workbench }>(({ props }) => {
  const rows = computed(() => rowsOf(Object.keys(props.bench.files())));
  const wrong = computed(() => new Set(props.bench.diagnostics().map(({ file }) => file)));
  /** The file whose name is being written, or `+` for a new one */
  const naming = signal('');
  const name = signal('');
  const why = signal('');
  const dragged = signal('');
  const over = signal('');
  const field = ref<HTMLInputElement>();

  const startNaming = (what: string) => {
    const active = props.bench.active();
    name(what === '+' ? active.slice(0, active.lastIndexOf('/') + 1) : what);
    why('');
    naming(what);
    // At once: a selection that is set a moment later goes between what is being typed
    field.el.focus();
    field.el.setSelectionRange(name().lastIndexOf('/') + 1, name().length);
  };
  const finish = () => {
    const from = naming();
    const to = name().trim();
    why(to === from ? '' : nameProblem(to) || (to in props.bench.files() ? 'There is a file of that name.' : ''));
    if (why()) return;
    if (from === '+') props.bench.add(to);
    else if (to !== from) props.bench.rename(from, to);
    naming('');
  };
  const remove = (file: string) => {
    if (confirm(`Delete ${file}?`)) props.bench.remove(file);
  };
  /** Alt and an arrow key do what dragging does */
  const step = (event: KeyboardEvent, file: string) => {
    if (event.key === 'F2') return startNaming(file);
    if (event.key === 'Delete') return remove(file);
    if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    const names = Object.keys(props.bench.files());
    const next = names[names.indexOf(file) + (event.key === 'ArrowUp' ? -1 : 1)];
    if (next) props.bench.move(file, next);
  };
  const drop = (event: DragEvent, file: string) => {
    event.preventDefault();
    if (dragged()) props.bench.move(dragged(), file);
    dragged('');
    over('');
  };

  return {
    template: html`
      <div class="head">
        <h2>Files</h2>
        <button class="window-tool" title="New file" aria-label="New file" @click=${startNaming('+')}>
          <i class="icon i-plus"></i>
        </button>
      </div>
      ${when(
        naming(),
        (what) => html`
          <form @submit.prevent=${finish}>
            <input
              ${field}
              bind:value=${name}
              aria-label=${what === '+' ? 'Name of the new file' : `New name of ${what}`}
              aria-invalid=${why() ? 'true' : 'false'}
              spellcheck="false"
              autocomplete="off"
              @keydown.esc=${naming('')}
              @blur=${name().trim() === naming() && naming('')}
            />
            ${when(why(), (text) => html`<p class="why" role="alert">${text}</p>`)}
          </form>
        `,
      )}
      <ul aria-label="Files of the project">
        ${repeat(
          rows(),
          (row) => html`
            <li
              class="row"
              class:active=${row.path === props.bench.active()}
              class:wrong=${wrong().has(row.path)}
              class:over=${over() === row.path}
              style="--depth: ${row.depth}"
              draggable=${row.folder ? 'false' : 'true'}
              @dragstart=${dragged(row.path)}
              @dragend=${over('')}
              @dragover=${(event) => {
                if (row.folder || !dragged()) return;
                event.preventDefault();
                over(row.path);
              }}
              @drop=${(event) => drop(event, row.path)}
            >
              ${when(
                row.folder,
                html`<span class="name folder">${row.label}</span>`,
                html`
                  <button
                    class="name"
                    title=${row.path}
                    aria-current=${row.path === props.bench.active() ? 'true' : null}
                    @click=${props.bench.open(row.path)}
                    @keydown=${(event) => step(event, row.path)}
                  >
                    ${row.label}
                  </button>
                `,
              )}
              ${when(
                !row.folder,
                html`
                  <button
                    class="tool"
                    title="Rename (F2)"
                    aria-label="Rename ${row.path}"
                    @click=${startNaming(row.path)}
                  >
                    <i class="icon i-edit"></i>
                  </button>
                `,
              )}
              ${when(
                !row.folder,
                html`
                  <button class="tool" title="Delete" aria-label="Delete ${row.path}" @click=${remove(row.path)}>
                    <i class="icon i-trash"></i>
                  </button>
                `,
              )}
            </li>
          `,
          { key: 'path' },
        )}
      </ul>
    `,
    styles,
  };
});
