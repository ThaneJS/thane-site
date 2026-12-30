import { action, computed, defineComponent, html, repeat, when } from 'thane';
import { loadEpisodes, setHeard, type Episode } from '../services/Api.js';

export const Episodes = defineComponent(() => {
  const episodes = computed(async () => loadEpisodes());

  const toggle = action(async ({ id, heard }: Episode) => {
    episodes.optimistic((all) => all.map((one) => (one.id === id ? { ...one, heard: !heard } : one)), { key: id });
    await setHeard(id, !heard);
  });

  return html`
    ${when(episodes() === undefined && !episodes.error(), html`<p>Loading the episodes</p>`)}
    <ul>
      ${repeat(
        episodes() ?? [],
        (one) => html`
          <li>
            <label><input type="checkbox" checked=${one.heard} @change=${toggle(one)} /> ${one.title}</label>
          </li>
        `,
        { key: 'id' },
      )}
    </ul>
    ${when(toggle.error() ?? episodes.error(), (error) => html`<p role="alert">${error.message}</p>`)}
  `;
});
