import { css, defineComponent, html, ref, signal, when } from 'thane';
import { Invoice } from './invoice.component.js';
import { actionsPlace } from './top-bar.store.js';

export const Office = defineComponent(() => {
  const page = signal('invoice');
  const actions = ref<HTMLDivElement>();

  return {
    template: html`
      <header>
        <button class="quiet" @click=${page(page() === 'invoice' ? 'home' : 'invoice')}>
          ${page() === 'invoice' ? 'Leave the invoice' : 'Open the invoice'}
        </button>
        <div ${actions}></div>
      </header>
      ${when(page() === 'invoice', Invoice(), html`<h2>Tea shop office</h2>`)}
    `,
    styles: css`
      header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 16px;
        padding: 8px;
        border-radius: 8px;
        background: var(--panel);
      }
    `,
    onMount: () => {
      actionsPlace(actions.el);
    },
  };
});
