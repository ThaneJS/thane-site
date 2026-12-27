import { computed, defineComponent, html, signal, when } from 'thane';
import { VisitsChart } from './visits-chart.component.js';

const weeks = [
  [112, 98, 140, 160, 210, 380, 340],
  [90, 105, 120, 180, 260, 410, 290],
];

export const Museum = defineComponent(() => {
  const week = signal(0);
  const open = signal(true);
  const visits = computed(() => weeks[week()] ?? []);

  return html`
    <p><button @click=${open(!open())}>${open() ? 'Hide' : 'Show'} the chart</button></p>
    <p><button class="quiet" @click=${week(1 - week())}>The ${week() === 0 ? 'next' : 'previous'} week</button></p>
    ${when(open(), VisitsChart({ visits: visits() }))}
  `;
});
