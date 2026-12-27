import { defineComponent, html, repeat, signal } from 'thane';

const weeks = [
  [4, 12, 30, 22, 8, 0, 2],
  [16, 6, 0, 0, 3, 27, 34],
];

export const RainChart = defineComponent(() => {
  const week = signal(0);
  const rain = () => weeks[week()] ?? [];

  return html`
    <svg viewBox="0 0 210 60" width="315" height="90" role="img" aria-label="Rain each day: ${rain().join(', ')} mm">
      ${repeat(
        rain(),
        (mm, day) => html`<rect x=${day * 30} y=${58 - mm} width="24" height=${mm + 2} fill="currentColor" />`,
      )}
    </svg>
    <p>Week ${week() + 1} <button @click=${week(1 - week())}>The other week</button></p>
  `;
});
