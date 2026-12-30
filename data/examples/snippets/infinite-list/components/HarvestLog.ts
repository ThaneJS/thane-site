import { computed, css, defineComponent, effect, html, onCleanup, ref, repeat, signal, when } from 'thane';
import { loadEntries } from '../services/Api.js';

export const HarvestLog = defineComponent(() => {
  const box = ref<HTMLDivElement>();
  const end = ref<HTMLDivElement>();
  const wanted = signal(1);
  const kept: Awaited<ReturnType<typeof loadEntries>>[] = [];

  const log = computed(async (signal) => {
    const count = wanted();
    while (kept.length < count) kept.push(await loadEntries(kept.length + 1, signal));
    return { entries: kept.flatMap((page) => page.entries), more: kept.at(-1)!.more };
  });
  const next = () => {
    if (log()?.more && !log.loading() && !log.error()) wanted(wanted() + 1);
  };

  return {
    template: html`
      <div class="box" tabindex="0" role="region" aria-label="Harvest log" ${box}>
        <ol>
          ${repeat(log()?.entries ?? [], (entry) => html`<li>${entry.text}</li>`, { key: 'id' })}
        </ol>
        <div ${end}>
          ${when(log.loading(), html`<p>Loading…</p>`)}
          ${when(
            log.error(),
            (error) => html`<p role="alert">${error.message}. <button @click=${log.reload()}>Try again</button></p>`,
          )}
          ${when(log() && !log()?.more, html`<p>That was the first harvest.</p>`)}
        </div>
      </div>
      <p role="status">${log()?.entries.length ?? 0} entries</p>
    `,
    styles: css`
      .box {
        height: 250px;
        margin-bottom: 12px;
        padding: 12px;
        overflow-y: auto;
        border: 1px solid var(--line);
        border-radius: 8px;
      }
      li {
        padding: 4px 0;
      }
    `,
    onMount: () => {
      const observer = new IntersectionObserver((seen) => seen.at(-1)?.isIntersecting && next(), {
        root: box.el,
        rootMargin: '100px',
      });
      onCleanup(() => observer.disconnect());
      effect(() => {
        log();
        observer.unobserve(end.el);
        observer.observe(end.el);
      });
    },
  };
});
