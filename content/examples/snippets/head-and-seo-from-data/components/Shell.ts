import { defineComponent, html, onCleanup, signal } from 'thane';

export const Shell = defineComponent(() => {
  const title = signal(document.title);

  return {
    template: html`
      <p>The tab says: <strong>${title()}</strong></p>
      <router-outlet></router-outlet>
    `,
    onMount: () => {
      const watcher = new MutationObserver(() => title(document.title));
      watcher.observe(document.head, { childList: true, subtree: true });
      onCleanup(() => watcher.disconnect());
    },
  };
});

export const NotFound = defineComponent(() => html`<p>There is no recipe here.</p>`);
