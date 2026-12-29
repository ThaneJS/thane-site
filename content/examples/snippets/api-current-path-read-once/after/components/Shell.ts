import { computed, defineComponent, html } from 'thane';
import { currentPath } from 'thane/router';

const floors: Record<string, string> = { '/': 'Ground floor', '/toys': 'Second floor' };

export const Shell = defineComponent(() => {
  const floor = computed(() => floors[currentPath()] ?? 'The stairs');

  return html`
    <p>You are here: <strong>${floor()}</strong></p>
    <nav aria-label="Floors"><a href="/">Hats</a> <a href="/toys">Toys</a></nav>
    <router-outlet></router-outlet>
  `;
});
