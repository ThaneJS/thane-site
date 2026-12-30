import {
  computed,
  defineComponent,
  html,
  onCleanup,
  ref,
  repeat,
  signal,
  untrack,
  when,
  type ReadonlySignal,
} from 'thane';
import type { ChartData, ChartRow } from '../models/Chart.js';
import styles from './BarChart.css';

const OURS = 'Thane';
const ROW = 44;

/** One set of bars, or of medians with their ranges: the name and the figure over the mark */
const ChartRows = defineComponent<{ rows: ReadonlySignal<ChartRow[]>; chart: ChartData; title: string }>(
  ({ props }) => {
    const chart = untrack(() => props.chart);
    const most = computed(() => Math.max(...props.rows().map((row) => row.high ?? row.value)));
    const figure = (value: number): string => `${chart.prefix ?? ''}${value.toFixed(chart.decimals)}`;
    const share = (value: number): string => `${((value / most()) * 100).toFixed(2)}%`;

    return html`
      <svg
        class="chart"
        width="100%"
        height=${props.rows().length * ROW}
        role="img"
        aria-label="${props.title}. The table has every figure."
      >
        ${repeat(
          props.rows(),
          (row, index) => html`
            <g class:ours=${row.name.startsWith(OURS)}>
              <title>${row.name} ${row.version}: ${figure(row.value)} ${chart.unit}</title>
              <rect class="hit" x="0" y=${index * ROW} width="100%" height=${ROW} />
              <text class="name" x="0" y=${index * ROW + 17}>${row.name}</text>
              <text class="value" x="100%" y=${index * ROW + 17} text-anchor="end">${figure(row.value)}</text>
              ${when(
                chart.form === 'range',
                html`
                  <g>
                    <line class="track" x1="0" x2="100%" y1=${index * ROW + 30} y2=${index * ROW + 30} />
                    <line
                      class="whisker"
                      x1=${share(row.low ?? row.value)}
                      x2=${share(row.high ?? row.value)}
                      y1=${index * ROW + 30}
                      y2=${index * ROW + 30}
                    />
                    <circle class="dot" cx=${share(row.value)} cy=${index * ROW + 30} r="6" />
                  </g>
                `,
                html`<rect class="bar" x="0" y=${index * ROW + 24} width=${share(row.value)} height="12" rx="2" />`,
              )}
            </g>
          `,
          { key: 'name' },
        )}
      </svg>
    `;
  },
);

const Panel = defineComponent<{ chart: ChartData; index: number; chosen: ReadonlySignal<string[]> }>(({ props }) => {
  const panel = untrack(() => props.chart.panels[props.index]!);
  const rows = computed(() => panel.rows.filter((row) => props.chosen().includes(row.name)));
  return html`
    <div class="panel">
      ${when(panel.title !== '', html`<p class="panel-title">${panel.title}</p>`)}
      ${ChartRows({ rows, chart: props.chart, title: `${props.chart.title}${panel.title ? `, ${panel.title}` : ''}` })}
    </div>
  `;
});

/** Figures of several frameworks for one measure, with the run they are from and a table of all of them */
export const BarChart = defineComponent<{ chart: ChartData }>(({ props }) => {
  // An article does not change while it shows, so its data is read once
  const chart = untrack(() => props.chart);
  const names = [...new Set(chart.panels.flatMap((panel) => panel.rows.map((row) => row.name)))];
  const chosen = signal(chart.shown ?? names);
  const figureEl = ref<HTMLElement>();
  const entered = signal(document.prerendering);
  const figure = (value: number | undefined): string =>
    value === undefined ? '' : `${chart.prefix ?? ''}${value.toFixed(chart.decimals)}`;
  const ranged = chart.form === 'range';
  const rows = chart.panels.flatMap((panel) => panel.rows.map((row) => ({ ...row, panel: panel.title })));

  const toggle = (name: string) => {
    const next = chosen().includes(name) ? chosen().filter((one) => one !== name) : [...chosen(), name];
    if (next.length > 0) chosen(next);
  };

  return {
    template: html`
      <figure class="figure" id="chart-${chart.id}" aria-label=${chart.title} class:waiting=${!entered()} ${figureEl}>
        <div class="figure-head">
          <p class="figure-title">${chart.title}</p>
          <p>${chart.measured} ${chart.better === 'lower' ? 'Lower is better.' : 'Higher is better.'}</p>
        </div>
        ${when(
          chart.shown !== undefined,
          html`
            <div class="chips" role="group" aria-label="Frameworks in the chart">
              ${repeat(
                names,
                (name) => html`
                  <button aria-pressed=${chosen().includes(name) ? 'true' : 'false'} @click=${toggle(name)}
                    >${name}</button
                  >
                `,
                { key: (name) => name },
              )}
            </div>
          `,
        )}
        <div class="panels ${chart.form}">
          ${repeat(chart.panels, (_panel, index) => html`${Panel({ chart, index, chosen })}`, { key: 'title' })}
        </div>
        <figcaption>
          <span>${chart.run}, ${chart.date}.</span>
          <a href=${chart.method}>Method</a> <a href=${chart.source}>Source</a>
          <a href=${chart.data} data-native>Raw data</a> <a href=${chart.href}>Link to this chart</a>
        </figcaption>
        <details class="figure-table">
          <summary>Show the figures as a table</summary>
          <div class="table-scroll" tabindex="0" role="region" aria-label="Figures of ${chart.title}">
            <table>
              <thead>
                <tr>
                  <th hidden=${chart.panels.length === 1}>Task</th>
                  <th>Framework</th>
                  <th>Version</th>
                  <th class="number">${chart.unit}</th>
                  <th class="number" hidden=${!ranged}>Least</th>
                  <th class="number" hidden=${!ranged}>Most</th>
                </tr>
              </thead>
              <tbody>
                ${repeat(
                  rows,
                  (row) => html`
                    <tr>
                      <td hidden=${chart.panels.length === 1}>${row.panel}</td>
                      <td>${row.name}</td>
                      <td>${row.version}</td>
                      <td class="number">${figure(row.value)}</td>
                      <td class="number" hidden=${!ranged}>${figure(row.low)}</td>
                      <td class="number" hidden=${!ranged}>${figure(row.high)}</td>
                    </tr>
                  `,
                  { key: (row) => `${row.panel} ${row.name}` },
                )}
              </tbody>
            </table>
          </div>
        </details>
      </figure>
    `,
    styles,
    onMount: () => {
      // One that shows at once is there with its bars. Another one draws them when the reader comes to it
      entered(entered() || figureEl.el.getBoundingClientRect().top < innerHeight);
      if (entered()) return;
      const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && entered(true), {
        threshold: 0.2,
      });
      observer.observe(figureEl.el);
      onCleanup(() => observer.disconnect());
    },
  };
});
