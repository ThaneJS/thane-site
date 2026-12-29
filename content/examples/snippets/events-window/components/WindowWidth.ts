import { defineComponent, html, onCleanup, signal } from 'thane';

export const WindowWidth = defineComponent(() => {
  const width = signal(window.innerWidth);

  return {
    template: html`<p>The window is ${width()} pixels wide, which is ${width() < 700 ? 'narrow' : 'wide'}.</p>`,
    onMount: () => {
      const measure = () => width(window.innerWidth);
      window.addEventListener('resize', measure);
      onCleanup(() => window.removeEventListener('resize', measure));
    },
  };
});
