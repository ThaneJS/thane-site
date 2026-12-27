import { defineComponent, html, signal } from 'thane';
import { searchNumber } from 'thane/router';

const page = searchNumber(1);

export const PageNumber = defineComponent(() => {
  const raw = signal('3');

  return html`
    <p><label for="page">/orders?page=</label> <input id="page" bind:value=${raw} /></p>
    <p>The page reads <strong>${page(raw())}</strong>.</p>
    <p>At <code>/orders</code> alone it reads <strong>${page(undefined)}</strong>.</p>
  `;
});
