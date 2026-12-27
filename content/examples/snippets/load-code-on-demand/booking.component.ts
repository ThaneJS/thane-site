import { action, defineComponent, html, mount, onCleanup, ref, signal, unmount, when, type MountHandle } from 'thane';
import { FetchedScripts } from './fetched-scripts.component.js';

export const Booking = defineComponent(() => {
  const seat = signal('');
  const open = signal(false);
  const place = ref<HTMLDivElement>();
  let map: MountHandle | undefined;

  const showMap = action(async () => {
    const { SeatMap } = await import('./seat-map.component.js');
    // Whoever left this page meanwhile has no place for it any more
    if (!place.el.isConnected || map) return;
    map = mount(SeatMap, { target: place.el, props: { seat } });
    open(true);
  });
  onCleanup(() => map && unmount(map));

  return html`
    <h1>The 7:42 to Simon’s Town</h1>
    <p>Your seat: ${seat() || 'any'}</p>
    ${when(
      !open() && !showMap.error(),
      html`
        <button disabled=${showMap.pending()} @click=${showMap()}>
          ${showMap.pending() ? 'Fetching the seats…' : 'Choose a seat'}
        </button>
      `,
    )}
    ${when(
      showMap.error(),
      html`
        <p role="alert"
          >The seats did not load. <button class="quiet" @click=${location.reload()}>Reload the page</button></p
        >
      `,
    )}
    <div ${place}></div>
    ${FetchedScripts()}
  `;
});
