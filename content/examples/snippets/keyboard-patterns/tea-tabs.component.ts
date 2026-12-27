import { css, defineComponent, html, ref, repeat, signal } from 'thane';

const tabs = [
  { id: 'taste', label: 'Taste', text: 'Malt and dried fruit, with some smoke at the end.' },
  { id: 'brewing', label: 'Brewing', text: 'Four minutes in water that has boiled, and milk if you like it.' },
  { id: 'origin', label: 'Origin', text: 'Picked in May, on the south bank of the Brahmaputra.' },
];

export const TeaTabs = defineComponent(() => {
  const chosen = signal(0);
  const list = ref<HTMLDivElement>();

  const onKey = (event: KeyboardEvent) => {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: chosen() === last ? 0 : chosen() + 1,
      ArrowLeft: chosen() === 0 ? last : chosen() - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    chosen(next);
    list.el.querySelectorAll('button')[next]?.focus();
  };

  return {
    template: html`
      <div ${list} role="tablist" aria-label="Assam" @keydown=${onKey}>
        ${repeat(
          tabs,
          (tab, index) => html`
            <button
              class="quiet"
              role="tab"
              id="tab-${tab.id}"
              aria-controls="panel"
              aria-selected=${chosen() === index}
              tabindex=${chosen() === index ? 0 : -1}
              @click=${chosen(index)}
            >
              ${tab.label}
            </button>
          `,
          { key: 'id' },
        )}
      </div>
      <div role="tabpanel" id="panel" aria-labelledby="tab-${tabs[chosen()]?.id}" tabindex="0">
        ${tabs[chosen()]?.text}
      </div>
    `,
    styles: css`
      [role='tablist'] {
        display: flex;
        gap: 4px;
        border-bottom: 1px solid var(--line);
      }
      [role='tab'] {
        border: 0;
        border-bottom: 3px solid transparent;
        border-radius: 0;
      }
      [aria-selected='true'] {
        border-color: var(--accent-text);
        color: var(--accent-text);
      }
      [role='tabpanel'] {
        padding: 16px 0;
      }
    `,
  };
});
