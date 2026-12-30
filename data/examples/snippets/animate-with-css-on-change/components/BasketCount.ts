import { css, defineComponent, html, ref, signal } from 'thane';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

export const BasketCount = defineComponent(() => {
  const count = signal(0);
  const badge = ref<HTMLSpanElement>();
  const add = () => {
    count(count() + 1);
    if (!calm.matches) badge.el.animate({ scale: [1, 1.5, 1] }, { duration: 250, easing: 'ease-out' });
  };

  return {
    template: html`
      <p>Basket <span ${badge} class="badge">${count()}</span></p>
      <button @click=${add}>Add a tin of Assam</button>
    `,
    styles: css`
      .badge {
        display: inline-block;
        min-width: 1.8em;
        padding: 0 0.5em;
        border-radius: 1em;
        background: var(--accent);
        color: #fff;
        text-align: center;
      }
    `,
  };
});
