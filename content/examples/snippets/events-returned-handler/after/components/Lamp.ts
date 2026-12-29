import { defineComponent, html, signal } from 'thane';

export const Lamp = defineComponent(() => {
  const on = signal(false);
  const switchOn = () => on(true);
  const switchOff = () => on(false);

  return html`<button @click=${on() ? switchOff() : switchOn()}>The lamp is ${on() ? 'on' : 'off'}</button>`;
});
