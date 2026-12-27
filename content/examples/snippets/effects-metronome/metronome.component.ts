import { css, defineComponent, effect, html, onCleanup, signal } from 'thane';

export const Metronome = defineComponent(() => {
  const tempo = signal('90');
  const running = signal(false);
  const beat = signal(0);

  effect(() => {
    if (!running()) return;
    const id = setInterval(() => beat((beat() + 1) % 4), 60_000 / Number(tempo()));
    onCleanup(() => clearInterval(id));
  });

  return {
    template: html`
      <p class="beats" aria-hidden="true">
        <i class:on=${beat() === 0}></i><i class:on=${beat() === 1}></i><i class:on=${beat() === 2}></i
        ><i class:on=${beat() === 3}></i>
      </p>
      <label>Tempo <input type="range" min="40" max="200" bind:value=${tempo} /> ${tempo()}</label>
      <button @click=${running(!running())}>${running() ? 'Stop' : 'Start'}</button>
    `,
    styles: css`
      .beats {
        display: flex;
        gap: 10px;
      }
      i {
        width: 22px;
        height: 22px;
        border: 2px solid var(--line);
        border-radius: 50%;
      }
      .on {
        border-color: var(--accent-text);
        background: var(--accent-text);
      }
    `,
  };
});
