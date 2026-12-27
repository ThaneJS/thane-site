import { css, defineComponent, html } from 'thane';
import { failureRate, latency, outcomes } from '../services/network.store.js';
import { Dropdown } from './dropdown.component.js';

/** The bad conditions, on demand. It belongs to the demonstration, and not to the shop */
export const NetworkPanel = defineComponent(() => ({
  template: html`
    ${Dropdown({
      label: 'Network',
      panel: html`
        <div class="panel">
          <p>The shop's server is a mock that runs in this page. Make it slow, or make it fail, and use the shop.</p>
          <label for="latency">Each answer takes <output>${latency()} ms</output></label>
          <input id="latency" type="range" min="0" max="3000" step="100" bind:value=${latency} />
          <label for="failures">Requests that fail <output>${failureRate()}%</output></label>
          <input id="failures" type="range" min="0" max="100" step="10" bind:value=${failureRate} />
          <p class="tally">
            ${outcomes().answered} answered, ${outcomes().cancelled} cancelled, ${outcomes().failed} failed
          </p>
        </div>
      `,
    })}
  `,
  styles: css`
    .panel {
      display: grid;
      gap: 8px;
      width: min(300px, calc(100vw - 76px));
    }
    label {
      display: flex;
      justify-content: space-between;
      margin-top: 8px;
    }
    .tally {
      color: var(--quiet);
      font-size: 0.875rem;
    }
  `,
}));
