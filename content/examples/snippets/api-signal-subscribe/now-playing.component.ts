import { defineComponent, html, onCleanup, signal } from 'thane';

const records = ['Blue Train', 'Kind of Blue', 'Time Out'];

export const NowPlaying = defineComponent(() => {
  const track = signal(0);

  // true: not called with the value there is now
  onCleanup(track.subscribe((index) => console.log(`Now playing: ${records[index]}`), true));

  return html`
    <p>${records[track()]} <button @click=${track((track() + 1) % records.length)}>Next record</button></p>
  `;
});
