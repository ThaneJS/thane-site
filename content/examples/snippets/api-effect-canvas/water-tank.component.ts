import { defineComponent, effect, html, ref, signal } from 'thane';

export const WaterTank = defineComponent(() => {
  const level = signal(60);
  const canvas = ref<HTMLCanvasElement>();

  const draw = (percent: number) => {
    const { width, height } = canvas.el;
    const pen = canvas.el.getContext('2d')!;
    pen.strokeStyle = pen.fillStyle = getComputedStyle(canvas.el).color;
    pen.clearRect(0, 0, width, height);
    pen.strokeRect(1, 1, width - 2, height - 2);
    pen.fillRect(1, height - (height * percent) / 100, width - 2, height);
  };

  return {
    template: html`
      <canvas ${canvas} width="90" height="120" role="img" aria-label="Tank, ${level()} percent full"></canvas>
      <p>
        <label for="level">Level: ${level()} %</label>
        <input id="level" type="range" value=${level()} @input=${(e) => level(e.currentTarget.valueAsNumber)} />
      </p>
    `,
    onMount: () => {
      effect(() => draw(level()));
    },
  };
});
