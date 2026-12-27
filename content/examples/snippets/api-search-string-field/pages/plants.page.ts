import { computed, definePage, effect, html, repeat, signal } from 'thane';
import { href } from 'thane/router';

const plants = ['Bladder fern', 'Dog rose', 'Guelder rose', 'Hart’s tongue fern', 'Rock rose', 'Royal fern'];

export const PlantsPage = definePage('/plants', ({ route }) => {
  const text = signal(route.search.q);
  const address = computed(() => href('/plants', { q: text() || undefined }));
  const found = computed(() => plants.filter((plant) => plant.toLowerCase().includes(text().toLowerCase())));
  effect(() => history.replaceState(history.state, '', address()));

  return html`
    <p><label for="q">Find a plant</label> <input id="q" type="search" bind:value=${text} /></p>
    <p><code>${address()}</code></p>
    <ul>
      ${repeat(found(), (plant) => html`<li>${plant}</li>`, { key: (plant) => plant })}
    </ul>
  `;
});
