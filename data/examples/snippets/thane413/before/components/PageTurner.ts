import { defineComponent, html as h, signal } from 'thane';

export const PageTurner = defineComponent(() => {
  const page = signal(1);

  return {
    template: h`
      <button class="quiet" @click=${page(page() - 1)} disabled=${page() === 1}>Back</button>
      Page ${page()}
      <button class="quiet" @click=${page(page() + 1)}>Next</button>
    `,
  };
});
