import { css, defineComponent, effect, html, onCleanup, ref, signal, when, type Fragment } from 'thane';
import { currentPath } from 'thane/router';

/** A button, and a panel that it opens. What the panel holds is the slot of whoever uses it */
// covers: Composition: a dropdown that any content goes into [when]
export const Dropdown = defineComponent<{ label: string; panel: Fragment; end?: boolean }>(({ props, root }) => {
  const open = signal(false);
  const button = ref<HTMLButtonElement>();
  const close = (): void => {
    open(false);
    button.el.focus();
  };

  // The panel closes when the page under it changes
  // covers: Routing: following the address [currentPath]
  effect(() => {
    currentPath();
    open(false);
  });

  return {
    template: html`
      <div @keydown.esc=${close}>
        <button ${button} class="quiet" aria-expanded=${open()} @click=${open(!open())}>${props.label}</button>
        ${when(open(), html`<section class:end=${props.end} aria-label=${props.label}>${props.panel}</section>`)}
      </div>
    `,
    styles: css`
      div {
        position: relative;
      }
      button::after {
        content: '';
        display: inline-block;
        width: 7px;
        height: 7px;
        margin: 0 2px 3px 10px;
        border: solid currentcolor;
        border-width: 0 2px 2px 0;
        rotate: 45deg;
      }
      section {
        position: absolute;
        z-index: 10;
        top: calc(100% + 6px);
        left: 0;
        width: max-content;
        max-width: calc(100vw - 40px);
        padding: 16px;
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--raised);
        box-shadow: var(--shadow);
      }
      .end {
        right: 0;
        left: auto;
      }
    `,
    onMount: () => {
      const leave = (event: Event): void => {
        if (!root.contains(event.target as Node)) open(false);
      };
      document.addEventListener('pointerdown', leave);
      document.addEventListener('focusin', leave);
      onCleanup(() => {
        document.removeEventListener('pointerdown', leave);
        document.removeEventListener('focusin', leave);
      });
    },
  };
});
