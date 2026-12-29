import { css, defineComponent, html, signal } from 'thane';

export const DeliveryCost = defineComponent<{ kilos: number }>(({ props }) => {
  const express = signal(false);

  return {
    template: html`
      <span role="status">Delivery: £${(props.kilos * (express() ? 4.5 : 2)).toFixed(2)}</span>
      <button class="quiet" aria-pressed=${express() ? 'true' : 'false'} @click=${express(!express())}
        >By tomorrow</button
      >
    `,
    styles: css`
      :host {
        display: flex;
        gap: 12px;
        align-items: center;
      }
    `,
  };
});
