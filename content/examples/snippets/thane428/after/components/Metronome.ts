import { defineComponent, effect, html, onCleanup, signal, untrack } from 'thane';

export const Metronome = defineComponent(() => {
  const tempo = signal('90');
  const beat = signal(0);

  effect(() => {
    const timer = setInterval(() => beat(untrack(() => beat()) + 1), 60_000 / Number(tempo()));
    onCleanup(() => clearInterval(timer));
  });

  return html`
    <label for="tempo">${tempo()} beats a minute</label>
    <input id="tempo" type="range" min="40" max="200" bind:value=${tempo} />
    <p><b>${(beat() % 4) + 1}</b> of 4</p>
  `;
});
