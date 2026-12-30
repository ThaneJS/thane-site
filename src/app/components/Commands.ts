import { defineComponent, html, ref, repeat, untrack, when, type Fragment } from 'thane';
import { packageManager, type PackageManager } from '../stores/Preferences.js';
import { strings } from '../services/Strings.js';
import { CopyButton } from './CopyButton.js';
import styles from './Commands.css';

interface CommandsProps {
  title: string;
  /** The package managers that the blocks of code are for, in their order */
  managers?: PackageManager[];
  children: Fragment;
}

/** Commands for a terminal, in the words of the package manager the visitor uses */
export const Commands = defineComponent<CommandsProps>(({ props }) => {
  const panes = ref<HTMLElement>();
  const managers = untrack(() => props.managers ?? []);

  // The prompt is for the reader, and not for the terminal
  const commands = () => {
    const shown = panes.el.querySelector(`[data-pm='${packageManager()}']`) ?? panes.el;
    return `${shown.textContent.trim().replace(/^\$ /gm, '')}\n`;
  };

  return {
    template: html`
      <div class="window shell">
        <div class="window-bar">
          <div class="window-tabs" role="group" aria-label="Package manager">
            ${when(managers.length === 0, html`<span class="file-tab">${props.title}</span>`)}
            ${repeat(
              managers,
              (name) => html`
                <button
                  class="file-tab"
                  aria-pressed=${packageManager() === name ? 'true' : 'false'}
                  @click=${packageManager(name)}
                >
                  ${name}
                </button>
              `,
              { key: (name) => name },
            )}
          </div>
          <div class="window-tools">
            ${CopyButton({ text: commands, label: 'Copy the command', word: strings.copy, look: 'window-tool copy' })}
          </div>
        </div>
        <div class="panes" ${panes}>${props.children}</div>
      </div>
    `,
    styles,
    onMount: () => {
      // The stylesheet shows the one of the chosen package manager, and all of them where there is no script
      for (const [at, block] of [...panes.el.querySelectorAll('pre')].entries()) {
        const name = managers[at];
        if (!name) continue;
        const panel = document.createElement('div');
        panel.role = 'tabpanel';
        panel.ariaLabel = name;
        panel.dataset['pm'] = name;
        block.replaceWith(panel);
        panel.append(block);
      }
    },
  };
});
