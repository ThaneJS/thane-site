import { defineComponent, html, onCleanup, signal, untrack } from 'thane';
import type { StatData } from '../models/chart.model.js';
import { building } from '../services/content.service.js';
import type { IslandProps } from '../services/islands.service.js';

const DURATION = 550;

/** One figure, one sentence that says what was measured, and the way to how */
export const StatTile = defineComponent<IslandProps>(({ props }) => {
  const stat = untrack(() => JSON.parse(props.host.dataset['props']!) as StatData);
  const still =
    building ||
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    props.host.getBoundingClientRect().top < innerHeight;
  const value = signal(still ? stat.value : 0);

  return {
    template: html`
      <div class="stat">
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
    onMount: () => {
      if (still) return;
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
      observer.observe(props.host);
      onCleanup(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    },
  };
});
