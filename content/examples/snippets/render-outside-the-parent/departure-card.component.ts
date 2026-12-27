import { css, defineComponent, html, ref, signal, when } from 'thane';

export const DepartureCard = defineComponent(() => {
  const plainOpen = signal(false);
  const button = ref<HTMLButtonElement>();
  const panel = ref<HTMLDivElement>();
  const place = () => {
    const { left, bottom } = button.el.getBoundingClientRect();
    panel.el.style.left = `${left + window.scrollX}px`;
    panel.el.style.top = `${bottom + window.scrollY + 4}px`;
  };

  return {
    template: html`
      <article>
        <h2>7:42 to Simon’s Town</h2>
        <button class="quiet" aria-expanded=${plainOpen()} @click=${plainOpen(!plainOpen())}>Stops, in the card</button>
        ${when(plainOpen(), html`<div class="panel inside">Salt River, Rondebosch, Wynberg, Muizenberg</div>`)}
        <button ${button}>Stops, in a popover</button>
        <div ${panel} popover class="panel" @beforetoggle=${place}>Salt River, Rondebosch, Wynberg, Muizenberg</div>
      </article>
    `,
    styles: css`
      button {
        margin-right: 8px;
      }
      article {
        position: relative;
        overflow: hidden;
        padding: 16px;
        border: 1px solid var(--line);
        border-radius: 12px;
      }
      .panel {
        position: absolute;
        inset: auto;
        margin: 0;
        padding: 12px 16px;
        border: 1px solid var(--line);
        border-radius: 8px;
        background: var(--panel);
        color: var(--ink);
      }
      .inside {
        top: calc(100% - 12px);
      }
    `,
    onMount: () => {
      button.el.popoverTargetElement = panel.el;
    },
  };
});
