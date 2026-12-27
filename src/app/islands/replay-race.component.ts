import { computed, defineComponent, html, onCleanup, repeat, signal, untrack } from 'thane';
import type { RaceData } from '../models/chart.model.js';
import type { IslandProps } from '../services/islands.service.js';

/** How long the slowest lane takes on screen */
const LONGEST = 4000;

/** The published times of one task, run off side by side. It is a replay of figures, and runs no framework. */
export const ReplayRace = defineComponent<IslandProps>(({ props }) => {
  const race = untrack(() => JSON.parse(props.host.dataset['props']!) as RaceData);
  const task = signal('0');
  const elapsed = signal(LONGEST);
  const lanes = computed(() => race.tasks[Number(task())]!.lanes);
  const slowest = computed(() => Math.max(...lanes().map((lane) => lane.ms)));
  let frame = 0;

  const run = () => {
    cancelAnimationFrame(frame);
    const started = performance.now();
    const step = () => {
      elapsed(Math.min(LONGEST, performance.now() - started));
      if (elapsed() < LONGEST) frame = requestAnimationFrame(step);
    };
    elapsed(0);
    step();
  };
  const share = (ms: number): number => Math.min(1, elapsed() / ((ms / slowest()) * LONGEST));

  return {
    template: html`
      <div class="race">
        <div class="race-bar">
          <label>
            Task
            <select class="field" bind:value=${task} @change=${run}>
              ${repeat(race.tasks, (one, index) => html`<option value="${index}">${one.name}</option>`, { key: 'name' })}
            </select>
          </label>
          <button class="button small" @click=${run}><i class="icon i-play"></i> Replay</button>
        </div>
        <ol class="lanes">
          ${repeat(
            lanes(),
            (lane) => html`
              <li class:ours=${lane.name.startsWith('Thane')} class:there=${share(lane.ms) === 1}>
                <span class="lane-name">${lane.name}</span>
                <span class="lane"><span class="runner" style="width: ${share(lane.ms) * 100}%"></span></span>
                <span class="lane-time">${lane.ms.toFixed(1)} ms</span>
              </li>
            `,
            { key: 'name' },
          )}
        </ol>
        <p class="race-note">
          A replay of published medians, slowed down so that they can be seen. No framework runs here.
          <a href=${race.source}>${race.run}</a>
        </p>
      </div>
    `,
    onMount: () => onCleanup(() => cancelAnimationFrame(frame)),
  };
});
