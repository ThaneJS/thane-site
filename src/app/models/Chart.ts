/** A chart, with every figure and where it comes from. The build makes it of the records in `data/figures/`. */

export interface ChartRow {
  name: string;
  /** The version that was measured */
  version?: string;
  value: number;
  low?: number;
  high?: number;
}

export interface ChartPanel {
  title: string;
  rows: ChartRow[];
}

export interface ChartData {
  id: string;
  title: string;
  /** Ranked bars, a median with the least and the most, or one small set of bars for each task */
  form: 'bars' | 'range' | 'multiples';
  unit: string;
  /** Before the figure: `$` */
  prefix?: string;
  decimals: number;
  better: 'lower' | 'higher';
  panels: ChartPanel[];
  /** The rows that show at first, when a reader may choose */
  shown?: string[];
  measured: string;
  run: string;
  date: string;
  source: string;
  method: string;
  data: string;
  /** The page of the chart alone */
  href: string;
}

export interface StatData {
  id: string;
  value: number;
  decimals: number;
  prefix: string;
  suffix: string;
  sentence: string;
  href: string;
  method: string;
}

export interface RaceData {
  run: string;
  source: string;
  tasks: { name: string; lanes: { name: string; ms: number }[] }[];
}
