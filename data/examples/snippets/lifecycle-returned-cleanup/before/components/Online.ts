import { defineComponent, html, signal } from 'thane';

export const Online = defineComponent(() => {
  const online = signal(navigator.onLine);

  return {
    template: html`<p>${online() ? 'Connected' : 'No connection'}</p>`,
    onMount: () => {
      const update = () => online(navigator.onLine);
      window.addEventListener('online', update);
      window.addEventListener('offline', update);
      return () => {
        window.removeEventListener('online', update);
        window.removeEventListener('offline', update);
      };
    },
  };
});
