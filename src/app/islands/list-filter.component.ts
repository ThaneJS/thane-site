import { defineComponent, effect, html, ref, signal } from 'thane';
import type { IslandProps } from '../services/islands.service.js';

/** A field that narrows a long list of the page: error codes, exports, recipes */
export const ListFilter = defineComponent<IslandProps>(({ props }) => {
  const text = signal('');
  const count = signal('');
  const place = ref<HTMLElement>();
  const list = props.content.querySelector<HTMLElement>('[data-payload]')!;

  return {
    template: html`
      <p class="filter">
        <label
          >${props.host.dataset['label'] ?? 'Filter the list'}
          <input type="search" bind:value=${text} autocomplete="off"
        /></label>
        <span role="status">${count()}</span>
      </p>
      <div ${place}></div>
    `,
    onMount: () => {
      place.el.replaceChildren(list);
      const rows = [...place.el.querySelectorAll<HTMLElement>('li, tbody tr')];
      effect(() => {
        const words = text().toLowerCase().split(/\s+/).filter(Boolean);
        let shown = 0;
        for (const row of rows) {
          const about = row.textContent.toLowerCase();
          row.hidden = !words.every((word) => about.includes(word));
          if (!row.hidden) shown++;
        }
        for (const group of place.el.querySelectorAll<HTMLElement>('[data-group]')) {
          group.hidden = !group.querySelector('li:not([hidden]), tbody tr:not([hidden])');
        }
        count(words.length > 0 ? `${shown} of ${rows.length}` : '');
      });
    },
  };
});
