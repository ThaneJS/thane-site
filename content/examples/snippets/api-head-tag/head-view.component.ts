import { css, defineComponent, html, onCleanup, signal } from 'thane';

/** Shows the tags of this document's head that match a selector, as they are now */
export const HeadView = defineComponent<{ match: string }>(({ props }) => {
  const tags = signal('');
  const read = () => tags([...document.head.querySelectorAll(props.match)].map((tag) => tag.outerHTML).join('\n'));

  return {
    template: html`<pre>${tags()}</pre>`,
    styles: css`
      pre {
        margin-top: 16px;
        padding: 12px;
        border-radius: 6px;
        background: var(--panel);
        white-space: pre-wrap;
      }
    `,
    onMount: () => {
      const observer = new MutationObserver(read);
      observer.observe(document.head, { subtree: true, childList: true, attributes: true });
      onCleanup(() => observer.disconnect());
      read();
    },
  };
});
