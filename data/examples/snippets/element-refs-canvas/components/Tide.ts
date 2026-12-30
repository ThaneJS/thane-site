import { css, defineComponent, effect, html, ref, signal } from 'thane';

export const Tide = defineComponent(() => {
  const range = signal(3);
  const canvas = ref<HTMLCanvasElement>();

  const draw = (metres: number) => {
    const { width, height } = canvas.el;
    const pen = canvas.el.getContext('2d')!;
    pen.clearRect(0, 0, width, height);
    pen.strokeStyle = getComputedStyle(canvas.el).color;
    pen.lineWidth = 2;
    pen.beginPath();
    for (let x = 0; x <= width; x++) pen.lineTo(x, height / 2 - Math.sin(x / 25) * metres * 9);
    pen.stroke();
  };

  return {
    template: html`
      <label for="range">Between high and low tide: ${range()} m</label>
      <input id="range" type="range" min="1" max="6" value=${range()} @input=${(e) => range(+e.currentTarget.value)} />
      <canvas ${canvas} width="320" height="120" role="img" aria-label="A curve of the tide"></canvas>
    `,
    styles: css`
      canvas {
        display: block;
        color: var(--accent-text);
      }
    `,
    onMount: () => {
      effect(() => draw(range()));
    },
  };
});
