import { computed, defineComponent, html, repeat, when } from 'thane';
import { loadMenu } from '../services/Api.js';

export const LunchMenu = defineComponent(() => {
  const menu = computed(async () => loadMenu());

  return html`
    ${when(
      menu,
      (dishes) => html`
        <ul>
          ${repeat(dishes, (dish) => html`<li>${dish.name}</li>`, { key: 'id' })}
        </ul>
      `,
      { loading: html`<p>Loading…</p>`, failed: html`<p role="alert">The menu did not load.</p>` },
    )}
  `;
});
