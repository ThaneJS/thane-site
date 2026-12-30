import { css, defineComponent, html, ref, repeat } from 'thane';

export type MenuItem = { label: string; run: () => void };

export const ActionMenu = defineComponent<{ label: string; items: MenuItem[] }>(({ props }) => {
  const button = ref<HTMLButtonElement>();
  const menu = ref<HTMLDivElement>();

  const place = () => {
    const { left, bottom } = button.el.getBoundingClientRect();
    menu.el.style.left = `${left + window.scrollX}px`;
    menu.el.style.top = `${bottom + window.scrollY + 4}px`;
  };
  const focusItem = (index: number) => {
    const items = [...menu.el.querySelectorAll('button')];
    items.at(index % items.length)?.focus();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return button.el.focus(); // the browser closes the menu
    if (event.key === 'Tab') return close();
    const now = [...menu.el.querySelectorAll('button')].indexOf(event.target as HTMLButtonElement);
    const next = { ArrowDown: now + 1, ArrowUp: now - 1, Home: 0, End: -1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    focusItem(next);
  };
  const close = () => {
    menu.el.hidePopover();
    button.el.focus();
  };
  const choose = (item: MenuItem) => {
    close();
    item.run();
  };

  return {
    template: html`
      <button ${button} class="quiet" aria-label=${props.label} aria-haspopup="menu">•••</button>
      <div
        ${menu}
        popover
        role="menu"
        aria-label=${props.label}
        @beforetoggle=${place}
        @toggle=${(event) => event.newState === 'open' && focusItem(0)}
        @keydown=${onKey}
      >
        ${repeat(
          props.items,
          (item) => html`<button role="menuitem" tabindex="-1" @click=${choose(item)}>${item.label}</button>`,
          { key: 'label' },
        )}
      </div>
    `,
    styles: css`
      [popover] {
        position: absolute;
        inset: auto;
        margin: 0;
        padding: 6px;
        border: 1px solid var(--line);
        border-radius: 8px;
        background: var(--panel);
        color: var(--ink);
        box-shadow: 0 8px 28px rgb(0 0 0 / 25%);
      }
      [role='menuitem'] {
        display: block;
        width: 100%;
        border: 0;
        background: transparent;
        color: inherit;
        font-weight: 400;
        text-align: left;
      }
      [role='menuitem']:is(:hover, :focus) {
        background: var(--accent);
        color: #fff;
      }
    `,
    // The browser then opens and closes the menu for the button, and says so to assistive technology
    onMount: () => {
      button.el.popoverTargetElement = menu.el;
    },
  };
});
