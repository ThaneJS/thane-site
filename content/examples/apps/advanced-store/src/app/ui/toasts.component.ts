import { css, defineComponent, effect, html, onCleanup, repeat, signal, when } from 'thane';
import { dismiss, toasts, type Toast } from '../services/toasts.store.js';

const ToastCard = defineComponent<{ toast: Toast }>(({ props }) => {
  const held = signal(false);

  // The time runs while nobody is at the toast, and starts again when they leave it
  // covers: Effects: a timer that is cleared when a component leaves [effect, onCleanup]
  effect(() => {
    if (held()) return;
    const timer = setTimeout(() => dismiss(props.toast.id), 6000);
    onCleanup(() => clearTimeout(timer));
  });

  return {
    template: html`
      <div
        class:failed=${props.toast.failed}
        @pointerenter=${held(true)}
        @pointerleave=${held(false)}
        @focusin=${held(true)}
        @focusout=${held(false)}
      >
        <p>${props.toast.text}</p>
        ${when(
          props.toast.undo,
          html`<button
            class="quiet"
            @click=${() => {
              props.toast.undo?.();
              dismiss(props.toast.id);
            }}
          >
            Undo
          </button>`,
        )}
        <button class="quiet" aria-label="Close the message" @click=${dismiss(props.toast.id)}>×</button>
      </div>
    `,
    styles: css`
      div {
        display: flex;
        gap: 8px;
        align-items: center;
        padding: 10px 10px 10px 16px;
        border: 1px solid var(--line);
        border-left: 4px solid var(--good);
        border-radius: 8px;
        background: var(--raised);
        box-shadow: var(--shadow);
      }
      .failed {
        border-left-color: var(--bad);
      }
      p {
        flex: 1;
      }
    `,
  };
});

/** The messages in the corner. They are read out by the shell's live region, and not from here */
// covers: Composition: toasts [repeat]
export const Toasts = defineComponent(() => ({
  template: html`${repeat(toasts(), (toast) => ToastCard({ toast }), { key: 'id' })}`,
  styles: css`
    :host {
      position: fixed;
      z-index: 20;
      right: 20px;
      bottom: 20px;
      display: grid;
      gap: 10px;
      width: min(380px, calc(100vw - 40px));
    }
  `,
}));
