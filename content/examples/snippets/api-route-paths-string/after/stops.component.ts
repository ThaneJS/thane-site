import { defineComponent, html, repeat, type RoutePaths } from 'thane';
import { navigate } from 'thane/router';

const stops: { label: string; to: RoutePaths }[] = [
  { label: 'Bakery', to: '/bakery' },
  { label: 'Pool', to: '/pool' },
];

export const Stops = defineComponent(
  () => html`
    <h1>Bus 4</h1>
    ${repeat(stops, (stop) => html`<p><button @click=${() => navigate(stop.to)}>${stop.label}</button></p>`)}
  `,
);
