import { defineComponent, html, mount, onCleanup, ref, signal, unmount } from 'thane';
import { drawMap } from '../services/Map.js';

const open = signal(0);

const Berth = defineComponent<{ harbour: string }>(({ props }) => {
  const nights = signal(1);

  return {
    template: html`
      <strong>${props.harbour}</strong>
      <button @click=${nights(nights() + 1)}>${nights()} × £24</button>
    `,
    onMount: () => {
      open(open() + 1);
      onCleanup(() => open(open() - 1));
    },
  };
});

export const HarbourMap = defineComponent(() => {
  const place = ref<HTMLDivElement>();

  return {
    template: html`
      <div ${place}></div>
      <p>Popups mounted: ${open()}</p>
    `,
    onMount: () => {
      const map = drawMap(place.el, ['Fowey', 'Salcombe', 'Tresco'], (popup, harbour) => {
        const handle = mount(Berth, { target: popup, props: { harbour } });
        return () => unmount(handle);
      });
      onCleanup(() => map.remove());
    },
  };
});
