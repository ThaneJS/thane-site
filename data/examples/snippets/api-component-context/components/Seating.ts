import { css, defineComponent, html, onCleanup, signal, type ComponentContext, type ReadonlySignal } from 'thane';

/** The width of a component's own element, for as long as the component lives */
const widthOf = ({ root }: ComponentContext): ReadonlySignal<number> => {
  const width = signal(0);
  const observer = new ResizeObserver(() => width(Math.round(root.getBoundingClientRect().width)));
  observer.observe(root);
  onCleanup(() => observer.disconnect());
  return width;
};

const Seats = defineComponent<{ row: string }>((ctx) => {
  const width = widthOf(ctx);

  return {
    template: html`<p>Row ${ctx.props.row}: room for ${Math.floor(width() / 44)} seats in ${width()} px</p>`,
    styles: css`
      :host {
        display: block;
        border-top: 1px solid var(--line);
      }
    `,
  };
});

export const Seating = defineComponent(() => {
  const share = signal('80');

  return html`
    <label for="share">Width of the hall</label>
    <input id="share" type="range" min="20" max="100" bind:value=${share} />
    <div style="width: ${share()}%">${Seats({ row: 'A' })} ${Seats({ row: 'B' })}</div>
  `;
});
