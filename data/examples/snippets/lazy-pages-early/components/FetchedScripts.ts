import { defineComponent, html, onCleanup, repeat, signal } from 'thane';

/** Lists the scripts of the site that the browser has fetched so far */
export const FetchedScripts = defineComponent(() => {
  const scripts = signal<string[]>([]);
  const add = (entries: PerformanceEntryList) => {
    const names = entries.map((entry) => entry.name.split('/').at(-1)!).filter((name) => name.endsWith('.js'));
    scripts([...new Set([...scripts(), ...names])]);
  };

  return {
    template: html`
      <h2>Scripts fetched so far</h2>
      <ol
        >${repeat(scripts(), (name) => html`<li><code>${name}</code></li>`)}</ol
      >
    `,
    onMount: () => {
      const observer = new PerformanceObserver((list) => add(list.getEntries()));
      observer.observe({ type: 'resource', buffered: true });
      onCleanup(() => observer.disconnect());
    },
  };
});
