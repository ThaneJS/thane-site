import { css, defineComponent, html } from 'thane';
import { calm, chosen } from '../stores/Motion.js';

export const Ferry = defineComponent(() => ({
  template: html`
    <div class="water" class:moving=${!calm()} role="img" aria-label="The ferry is on its way to the island">
      <div class="ferry"></div>
    </div>
    <label for="motion">Motion</label>
    <select id="motion" value=${chosen()} @change=${(e) => chosen(e.currentTarget.value as 'system' | 'full' | 'less')}>
      <option value="system">As the system says</option>
      <option value="full">Full</option>
      <option value="less">Less</option>
    </select>
    <p>${calm() ? 'The ferry stands still.' : 'The ferry moves.'}</p>
  `,
  styles: css`
    .water {
      height: 64px;
      margin-bottom: 16px;
      padding: 16px 24px;
      overflow: hidden;
      border-bottom: 10px solid var(--accent);
      border-radius: 8px;
      background: var(--panel);
    }
    .ferry {
      width: 72px;
      height: 38px;
      border-radius: 4px 4px 28px 28px;
      background: var(--ink);
    }
    .moving .ferry {
      animation: cross 5s ease-in-out infinite alternate;
    }
    @keyframes cross {
      to {
        translate: min(420px, 60vw) 0;
        rotate: 3deg;
      }
    }
  `,
}));
