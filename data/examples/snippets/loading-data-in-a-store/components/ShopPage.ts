import { defineComponent, html, when } from 'thane';
import { shop } from '../stores/Shop.js';

const ShopName = defineComponent(() => html`<h3>${shop()?.name ?? 'Loading'}</h3>`);

const OpeningHours = defineComponent(
  () => html`
    ${when(shop, (s) => html`<p>Open ${s.open}. Requests sent: ${s.requests}</p>`, {
      failed: html`<p role="alert">The opening hours did not load.</p>`,
    })}
  `,
);

export const ShopPage = defineComponent(() => html`${ShopName()} ${OpeningHours()}`);
