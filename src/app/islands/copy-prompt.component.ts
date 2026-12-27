import { defineComponent, html, ref, untrack } from 'thane';
import type { IslandProps } from '../services/islands.service.js';
import { CopyButton } from '../ui/copy-button.component.js';

/** A prompt for a coding agent, with a button that copies it */
export const CopyPrompt = defineComponent<IslandProps>(({ props }) => {
  const place = ref<HTMLElement>();
  const prompt = untrack(() => props.content.querySelector('pre')!);
  return {
    template: html`
      <details class="prompt">
        <summary>${props.host.dataset['title']}</summary>
        <div ${place}></div>
      </details>
      ${CopyButton({
        text: () => prompt.textContent,
        label: 'Copy the prompt for a coding agent',
        word: 'Copy the prompt',
        icon: 'agent',
        look: 'button prompt-copy',
      })}
    `,
    onMount: () => place.el.replaceChildren(prompt),
  };
});
