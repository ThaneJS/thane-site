import { css, defineComponent, html, signal } from 'thane';

export const RainGauge = defineComponent(() => {
  const millimetres = signal(12);

  return {
    template: html`
      <label for="rain">Rain today: ${millimetres()} mm</label>
      <input
        id="rain"
        type="range"
        max="40"
        value=${millimetres()}
        @input=${(e) => millimetres(e.currentTarget.valueAsNumber)}
      />
      <div class="glass" style="--level: ${(millimetres() / 40) * 100}%"></div>
    `,
    styles: css`
      .glass {
        width: 48px;
        height: 120px;
        border: 1px solid var(--line);
        border-radius: 0 0 8px 8px;
        background: linear-gradient(to top, var(--accent) var(--level), transparent var(--level));
      }
    `,
  };
});
