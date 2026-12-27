import { css, defineComponent, html, signal } from 'thane';
import { TipButton } from './tip-button.component.js';

export const Letter = defineComponent(() => {
  const bold = signal(false);
  const large = signal(false);

  return {
    template: html`
      <div class="tools" role="group" aria-label="Formatting">
        ${TipButton({ sign: 'B', tip: 'Bold', onPress: () => bold(!bold()) })}
        ${TipButton({ sign: 'A+', tip: 'Larger text', onPress: () => large(!large()) })}
        ${TipButton({ sign: '↺', tip: 'Back to plain text', onPress: () => (bold(false), large(false)) })}
      </div>
      <p style="font-weight: ${bold() ? 700 : 400}; font-size: ${large() ? 1.3 : 1}rem">
        The 7:42 to Simon’s Town leaves from platform 3.
      </p>
    `,
    styles: css`
      .tools {
        display: flex;
        gap: 8px;
        margin: 28px 0 16px;
      }
    `,
  };
});
