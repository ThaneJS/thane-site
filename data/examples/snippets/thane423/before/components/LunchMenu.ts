import { defineComponent, html, repeat, signal } from 'thane';
import { loadMenu, type Dish } from '../services/Api.js';

export const LunchMenu = defineComponent(() => {
  const menu = signal<Dish[]>([]);

  return {
    template: html`
      <ul>
        ${repeat(menu(), (dish) => html`<li>${dish.name}</li>`, { key: 'id', empty: html`<li>Loading…</li>` })}
      </ul>
    `,
    onMount: () => {
      void loadMenu().then((dishes) => menu(dishes));
    },
  };
});
