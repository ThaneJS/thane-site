import { computed, defineComponent, html, ref, repeat, signal, when } from 'thane';
import styles from './command-palette.component.css';

export interface Command {
  label: string;
  /** The keys that do the same */
  keys?: string;
  run: () => void;
}

interface CommandPaletteProps {
  label: string;
  commands: Command[];
  close: () => void;
}

/** Everything the page can do, or every file, by a word of its name */
export const CommandPalette = defineComponent<CommandPaletteProps>(({ props }) => {
  const dialog = ref<HTMLDialogElement>();
  const text = signal('');
  const active = signal(0);
  const shown = computed(() => {
    const words = text().toLowerCase().split(/\s+/).filter(Boolean);
    return props.commands.filter(({ label }) => words.every((word) => label.toLowerCase().includes(word)));
  });

  const run = (command: Command | undefined) => {
    dialog.el.close();
    command?.run();
  };
  const pressed = (event: KeyboardEvent) => {
    const { length } = shown();
    if (event.key === 'ArrowDown') active((active() + 1) % Math.max(1, length));
    else if (event.key === 'ArrowUp') active((active() + length - 1) % Math.max(1, length));
    else if (event.key === 'Enter') run(shown()[active()]);
    else return;
    event.preventDefault();
    document.getElementById(`command-${active()}`)?.scrollIntoView({ block: 'nearest' });
  };

  return {
    template: html`
      <dialog
        ${dialog}
        aria-label=${props.label}
        @close=${props.close()}
        @click=${(event) => event.target === event.currentTarget && dialog.el.close()}
      >
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="commands"
          aria-activedescendant="command-${active()}"
          aria-label=${props.label}
          placeholder=${props.label}
          autocomplete="off"
          spellcheck="false"
          bind:value=${text}
          @input=${active(0)}
          @keydown=${pressed}
        />
        <ul id="commands" role="listbox" aria-label=${props.label}>
          ${repeat(
            shown(),
            (command, index) => html`
              <li
                id="command-${index}"
                role="option"
                aria-selected=${index === active() ? 'true' : 'false'}
                @pointermove=${active(index)}
                @click=${run(command)}
              >
                <span>${command.label}</span> <kbd>${command.keys ?? ''}</kbd>
              </li>
            `,
            { key: 'label' },
          )}
        </ul>
        ${when(shown().length === 0, html`<p class="none">Nothing has these words.</p>`)}
      </dialog>
    `,
    styles,
    onMount: () => dialog.el.showModal(),
  };
});
