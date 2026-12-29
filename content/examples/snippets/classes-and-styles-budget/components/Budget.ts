import { computed, css, defineComponent, html, signal } from 'thane';

const BUDGET = 400;

export const Budget = defineComponent(() => {
  const spent = signal('260');
  const share = computed(() => Math.min(100, (Number(spent()) / BUDGET) * 100));

  return {
    template: html`
      <label
        >Spent <input type="range" min="0" max="500" step="10" bind:value=${spent} /> £${spent()} of £${BUDGET}</label
      >
      <div class="track"><div class="bar" class:over=${Number(spent()) > BUDGET} style="width: ${share()}%"></div></div>
    `,
    styles: css`
      .track {
        overflow: hidden;
        height: 14px;
        border: 1px solid var(--line);
        border-radius: 7px;
      }
      .bar {
        height: 100%;
        background: var(--good);
      }
      .over {
        background: var(--bad);
      }
    `,
  };
});
