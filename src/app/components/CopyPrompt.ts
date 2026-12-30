import { defineComponent, html, ref, type Fragment } from 'thane';
import { CopyButton } from './CopyButton.js';
import styles from './CopyPrompt.css';

/** A prompt for a coding agent, with a button that copies it */
export const CopyPrompt = defineComponent<{ title: string; children: Fragment }>(({ props }) => {
  const prompt = ref<HTMLElement>();
  return {
    template: html`
      <details class="prompt">
        <summary>${props.title}</summary>
        <div ${prompt}>${props.children}</div>
      </details>
      ${CopyButton({
        text: () => prompt.el.textContent.trim(),
        label: 'Copy the prompt for a coding agent',
        word: 'Copy the prompt',
        icon: 'agent',
        look: 'button prompt-copy',
      })}
    `,
    styles,
  };
});
