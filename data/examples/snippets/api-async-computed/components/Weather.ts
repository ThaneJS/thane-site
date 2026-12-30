import { computed, defineComponent, html, when, type AsyncComputed } from 'thane';
import { loadWind } from '../services/Api.js';

const LoadStatus = defineComponent<{ source: AsyncComputed<unknown> }>(
  ({ props }) => html`
    <button @click=${props.source.reload()} disabled=${props.source.loading()}>
      ${props.source.loading() ? 'Loading' : 'Load again'}
    </button>
    ${when(props.source.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `,
);

export const Weather = defineComponent(() => {
  const wind = computed(async (signal) => loadWind(signal));

  return html`
    <p>Wind at the lighthouse: ${wind() ?? 'no reading yet'} ${wind() === undefined ? '' : 'm/s'}</p>
    ${LoadStatus({ source: wind })}
  `;
});
