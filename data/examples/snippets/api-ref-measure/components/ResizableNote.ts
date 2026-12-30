import { css, defineComponent, html, onCleanup, ref, signal } from 'thane';

export const ResizableNote = defineComponent(() => {
  const box = ref<HTMLDivElement>();
  const width = signal(0);

  return {
    template: html`
      <div class="note" ${box}>Drag my corner. The harbour ferry leaves at ten past every hour.</div>
      <p>${width()} pixels wide</p>
    `,
    styles: css`
      .note {
        width: 260px;
        max-width: 100%;
        margin-bottom: 12px;
        padding: 12px;
        border: 1px solid var(--line);
        overflow: auto;
        resize: horizontal;
      }
    `,
    onMount: () => {
      const observer = new ResizeObserver(() => width(Math.round(box.el.offsetWidth)));
      observer.observe(box.el);
      onCleanup(() => observer.disconnect());
    },
  };
});
