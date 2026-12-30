import { css, defineComponent, html, signal } from 'thane';

export const KitchenLamp = defineComponent(() => {
  const on = signal(false);

  return {
    template: html`
      <p class="lamp" class:lit=${on()}>The kitchen lamp is ${on() ? 'on' : 'off'}.</p>
      <button aria-pressed=${on()} @click=${on(!on())}>Lamp</button>
    `,
    styles: css`
      .lit {
        color: var(--accent-text);
        font-weight: 600;
      }
    `,
  };
});
