import { defineComponent, html, onCleanup, repeat, signal } from 'thane';

const read = () => [
  document.title,
  ...Array.from(document.head.querySelectorAll('meta[name="description"], [property^="og:"], [rel="canonical"]')).map(
    (tag) =>
      `${tag.getAttribute('property') ?? tag.getAttribute('name') ?? 'canonical'}: ${
        tag.getAttribute('content') ?? tag.getAttribute('href')
      }`,
  ),
];

export const Shell = defineComponent(() => {
  const head = signal<string[]>([]);

  return {
    template: html`
      <nav aria-label="Main"><a href="/">All walks</a> · <a href="/coast">The coast path</a></nav>
      <router-outlet></router-outlet>
      <h2>In the head now</h2>
      <ul>
        ${repeat(head(), (line) => html`<li><code>${line}</code></li>`)}
      </ul>
    `,
    onMount: () => {
      const watcher = new MutationObserver(() => head(read()));
      watcher.observe(document.head, { childList: true, subtree: true, attributes: true });
      onCleanup(() => watcher.disconnect());
      head(read());
    },
  };
});
