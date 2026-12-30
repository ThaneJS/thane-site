import { defineComponent, effect, html, onCleanup, ref } from 'thane';
import { createBarChart } from '../services/BarChart.js';

export const VisitsChart = defineComponent<{ visits: number[] }>(({ props }) => {
  const place = ref<HTMLDivElement>();

  return {
    template: html`<div ${place} role="img" aria-label="Visits a day: ${props.visits.join(', ')}"></div>`,
    onMount: () => {
      const chart = createBarChart(place.el);
      effect(() => chart.draw(props.visits)); // now, and when the visits change
      onCleanup(() => chart.destroy());
    },
  };
});
