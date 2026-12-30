import { defineComponent, html, signal } from 'thane';

export const PageTurner = defineComponent(() => {
  const page = signal(1);

  return {
    template: html`
      <button class="quiet" @click=${page(page() - 1)} disabled=${page() === 1}>Back</button>
      Page ${page()}
      <button class="quiet" @click=${page(page() + 1)}>Next</button>
    `,
  };
});
