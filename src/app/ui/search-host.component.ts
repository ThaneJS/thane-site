import { computed, defineComponent, effect, html, mount, onCleanup, ref, unmount, untrack, when } from 'thane';
import { closeSearch } from '../services/search.store.js';

/** Loads the search when it first opens, so that a page that is only read does not carry it */
export const SearchHost = defineComponent(() => {
  const place = ref<HTMLElement>();
  const dialog = computed(async () => (await import('./search-dialog.component.js')).SearchDialog);
  return {
    template: html`
      <div ${place}></div>
      ${when(
        dialog.error(),
        html`<p role="alert">The search could not be loaded. <button @click=${closeSearch()}>Close</button></p>`,
      )}
    `,
    onMount: () => {
      effect(() => {
        const loaded = dialog();
        if (!loaded) return;
        // What the dialog reads while it is mounted would belong to this effect, and each of its changes would mount it again
        const handle = untrack(() => mount(loaded, { target: place.el }));
        onCleanup(() => unmount(handle));
      });
    },
  };
});
