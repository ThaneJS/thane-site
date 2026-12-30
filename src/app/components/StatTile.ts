import { defineComponent, html, onCleanup, ref, signal, untrack } from 'thane';
import type { StatData } from '../models/Chart.js';
import styles from './StatTile.css';

const DURATION = 550;

/** One figure, one sentence that says what was measured, and the way to how */
export const StatTile = defineComponent<{ stat: StatData }>(({ props }) => {
  const stat = untrack(() => props.stat);
  const tile = ref<HTMLElement>();
  const value = signal(stat.value);

  return {
    template: html`
      <div class="stat" ${tile}>
        <p class="stat-figure" aria-hidden="true">
          ${stat.prefix}${value().toFixed(stat.decimals)}<small>${stat.suffix}</small>
        </p>
        <p class="stat-sentence">
          <span class="visually-hidden">${stat.prefix}${stat.value.toFixed(stat.decimals)}${stat.suffix}:</span>
          ${stat.sentence}
        </p>
        <a href=${stat.href}>${stat.method}</a>
      </div>
    `,
    styles,
    onMount: () => {
      // One that shows at once has its figure. Another one counts up to it when the reader comes to it
      if (
        document.prerendering ||
        matchMedia('(prefers-reduced-motion: reduce)').matches ||
        tile.el.getBoundingClientRect().top < innerHeight
      )
        return;
      value(0);
      let frame = 0;
      const count = (started: number) => {
        const done = Math.min(1, (performance.now() - started) / DURATION);
        value(stat.value * (1 - (1 - done) ** 3));
        if (done < 1) frame = requestAnimationFrame(() => count(started));
      };
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        count(performance.now());
      });
      observer.observe(tile.el);
      onCleanup(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    },
  };
});
