import { defineComponent, html, onCleanup, signal } from 'thane';

export const Kettle = defineComponent(() => {
  const degrees = signal(20);

  return {
    template: html`<p>The water is at ${degrees()} °C${degrees() === 100 ? ', pour it now' : ''}</p>`,
    onMounted: () => {
      const timer = setInterval(() => degrees(Math.min(degrees() + 4, 100)), 400);
      onCleanup(() => clearInterval(timer));
    },
  };
});
