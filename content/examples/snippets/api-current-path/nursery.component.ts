import { computed, defineComponent, html } from 'thane';
import { currentPath } from 'thane/router';

export const Nursery = defineComponent(() => {
  const trail = computed(() => ['Nursery', ...currentPath().split('/').filter(Boolean)].join(' › '));

  return html`
    <p>You are here: <strong>${trail()}</strong></p>
    <router-outlet></router-outlet>
  `;
});
