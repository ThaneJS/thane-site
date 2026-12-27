import { action, defineComponent, html, signal, when } from 'thane';
import { copyText } from '../services/clipboard.service.js';
import { strings } from '../strings.js';
import styles from './copy-button.component.css';

interface CopyButtonProps {
  /** Gives the text when the button is pressed, as some of it is loaded only then */
  text: () => string | Promise<string>;
  /** What is copied, for a screen reader and as the button's title */
  label: string;
  /** The word on the button. Without one it is only an icon */
  word?: string;
  icon?: 'copy' | 'link' | 'agent';
  /** Classes of the button, as it is a tool of a window here and a button of the page there */
  look: string;
}

/** Every button of the site that copies something: it says that it did, or that it could not */
export const CopyButton = defineComponent<CopyButtonProps>(({ props }) => {
  const copied = signal(false);
  const copy = action(async () => {
    await copyText(await props.text());
    copied(true);
    setTimeout(() => copied(false), 2000);
  });
  const icon = () => (copy.error() ? 'close' : copied() ? 'check' : (props.icon ?? 'copy'));
  const word = () => (copy.error() ? strings.notCopied : copied() ? strings.copied : props.word);

  return {
    template: html`
      <button class=${props.look} title=${props.label} aria-label=${props.label} @click=${copy()}>
        <i class="icon i-${icon()}"></i> ${when(props.word, html`<span>${word()}</span>`)}
      </button>
      <span class="visually-hidden" role="status"
        >${copy.error() ? strings.notCopied : copied() ? strings.copied : ''}</span
      >
    `,
    styles,
  };
});
