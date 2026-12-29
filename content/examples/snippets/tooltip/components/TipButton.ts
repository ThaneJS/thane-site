import { css, defineComponent, effect, html, onCleanup, signal } from 'thane';

let made = 0;

export const TipButton = defineComponent<{ sign: string; tip: string; onPress: () => void }>(({ props }) => {
  const id = `tip-${++made}`;
  const shown = signal(false);
  // Escape takes the tip away wherever the focus is, as the pointer alone may have brought it
  effect(() => {
    if (!shown()) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && shown(false);
    document.addEventListener('keydown', onKey);
    onCleanup(() => document.removeEventListener('keydown', onKey));
  });

  return {
    template: html`
      <span
        class="around"
        @mouseenter=${shown(true)}
        @mouseleave=${shown(false)}
        @focusin=${shown(true)}
        @focusout=${shown(false)}
      >
        <button class="quiet" aria-labelledby=${id} @click=${props.onPress()}>${props.sign}</button>
        <span role="tooltip" id=${id} class:shown=${shown()}>${props.tip}</span>
      </span>
    `,
    styles: css`
      .around {
        position: relative;
        display: inline-block;
      }
      [role='tooltip'] {
        position: absolute;
        bottom: 100%;
        left: 50%;
        z-index: 1;
        padding: 4px 10px;
        border-radius: 6px;
        background: var(--ink);
        color: var(--page);
        font-size: 0.85rem;
        white-space: nowrap;
        translate: -50% -4px;
        visibility: hidden;
        opacity: 0;
      }
      [role='tooltip'].shown {
        visibility: visible;
        opacity: 1;
        transition:
          opacity 120ms 300ms,
          visibility 0s 300ms;
      }
      /* The way from the button to the tip, so that the pointer can go there */
      [role='tooltip']::after {
        content: '';
        position: absolute;
        inset: 100% 0 -8px;
      }
    `,
  };
});
