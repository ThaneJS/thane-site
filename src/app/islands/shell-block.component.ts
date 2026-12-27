import { defineComponent, html, ref, repeat, untrack, when } from 'thane';
import type { ShellData } from '../models/code.model.js';
import type { IslandProps } from '../services/islands.service.js';
import { PACKAGE_MANAGERS, packageManager } from '../services/preferences.store.js';
import { strings } from '../strings.js';
import { CopyButton } from '../ui/copy-button.component.js';

/** Commands for a terminal, in the words of the package manager the visitor uses */
export const ShellBlock = defineComponent<IslandProps>(({ props }) => {
  const data = untrack(() => JSON.parse(props.host.dataset['props']!) as ShellData);
  const panes = ref<HTMLElement>();
  const code = untrack(() => [...props.content.querySelectorAll<HTMLElement>('pre')]);
  const several = data.variants.length > 1;

  // Comments and the prompt are for the reader, and not for the terminal
  const commands = () => {
    const shown = code.find((one) => one.dataset['pm'] === packageManager()) ?? code[0]!;
    return `${[...shown.querySelectorAll('.line')].map((line) => line.textContent.replace(/^\$ /, '')).join('\n')}\n`;
  };

  return {
    template: html`
      <div class="window shell">
        <div class="window-bar">
          <div class="window-tabs" role="group" aria-label="Package manager">
            ${when(!several, html`<span class="file-tab">${data.title}</span>`)}
            ${repeat(
              several ? PACKAGE_MANAGERS : [],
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
        <div class="panes" ${panes}></div>
      </div>
    `,
    onMount: () => panes.el.replaceChildren(...code),
  };
});
