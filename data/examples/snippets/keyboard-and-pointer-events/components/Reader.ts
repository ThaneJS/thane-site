import { css, defineComponent, html, ref, signal } from 'thane';

const MIN = 110;
const MAX = 320;

export const Reader = defineComponent(() => {
  const width = signal(170);
  const dragging = signal(false);
  const panes = ref<HTMLDivElement>();
  const resize = (to: number) => width(Math.min(Math.max(Math.round(to), MIN), MAX));

  const grab = (event: PointerEvent & { currentTarget: HTMLElement }) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging(true);
  };
  const drag = (event: PointerEvent) => {
    if (dragging()) resize(event.clientX - panes.el.getBoundingClientRect().left);
  };

  return {
    template: html`
      <div class="panes" ${panes} style="grid-template-columns: ${width()}px 14px 1fr">
        <ol>
          <li>The kettle</li>
          <li>Leaves and water</li>
          <li>The second cup</li>
        </ol>
        <div
          role="separator"
          tabindex="0"
          aria-label="Width of the contents"
          aria-orientation="vertical"
          aria-valuemin=${MIN}
          aria-valuemax=${MAX}
          aria-valuenow=${width()}
          class:dragging=${dragging()}
          @pointerdown=${grab}
          @pointermove=${drag}
          @lostpointercapture=${dragging(false)}
          @keydown.left.prevent=${resize(width() - 20)}
          @keydown.right.prevent=${resize(width() + 20)}
        ></div>
        <p>Warm the pot first, and pour that water away. The leaves go in dry, and the water goes over them.</p>
      </div>
    `,
    styles: css`
      .panes {
        display: grid;
        min-height: 150px;
      }
      [role='separator'] {
        border-inline: 5px solid var(--page);
        background: var(--line);
        cursor: col-resize;
        touch-action: none;
      }
      [role='separator']:hover,
      .dragging {
        background: var(--accent-text);
      }
      p {
        padding-left: 12px;
      }
    `,
  };
});
