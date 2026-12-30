import { css, defineComponent, effect, html, onCleanup, repeat, signal, when } from 'thane';
import { closeToast, toasts, type Toast } from '../stores/Toasts.js';

const ToastCard = defineComponent<{ toast: Toast }>(({ props }) => {
  const held = signal(false);
  let cameFrom: HTMLElement | null = null;
  // The clock starts again each time the pointer or the focus leaves
  effect(() => {
    if (held()) return;
    const timer = setTimeout(() => closeToast(props.toast.id), 6000);
    onCleanup(() => clearTimeout(timer));
  });
  const onFocus = (event: FocusEvent) => {
    held(true);
    cameFrom ??= event.relatedTarget as HTMLElement | null;
  };
  const close = () => {
    closeToast(props.toast.id);
    cameFrom?.focus();
  };
  const undo = () => {
    props.toast.undo?.();
    close();
  };

  return html`
    <div
      class="toast"
      @mouseenter=${held(true)}
      @mouseleave=${held(false)}
      @focusin=${onFocus}
      @focusout=${held(false)}
    >
      <span>${props.toast.text}</span>
      ${when(props.toast.undo, html`<button class="quiet" @click=${undo}>Undo</button>`)}
      <button class="quiet" aria-label="Close" @click=${close}>×</button>
    </div>
  `;
});

export const Toaster = defineComponent(() => ({
  template: html`
    <div class="toasts" role="status" aria-atomic="false">
      ${repeat(toasts(), (toast) => ToastCard({ toast }), { key: 'id' })}
    </div>
  `,
  styles: css`
    .toasts {
      position: fixed;
      right: 16px;
      bottom: 16px;
      display: grid;
      gap: 8px;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 10px 10px 16px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--panel);
      box-shadow: 0 6px 24px rgb(0 0 0 / 25%);
    }
    .toast > span {
      flex: 1;
    }
    @media (prefers-reduced-motion: no-preference) {
      .toast {
        animation: rise 180ms ease-out;
      }
    }
    @keyframes rise {
      from {
        opacity: 0;
        translate: 0 12px;
      }
    }
  `,
}));
