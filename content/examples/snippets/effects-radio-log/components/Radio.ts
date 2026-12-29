import { defineComponent, effect, html, repeat, signal, untrack } from 'thane';

export const Radio = defineComponent(() => {
  const station = signal('Radio 3');
  const volume = signal('4');
  const heard = signal<string[]>([]);

  effect(() => {
    const line = `${station()}, at volume ${untrack(() => volume())}`;
    heard([...untrack(() => heard()), line]);
  });

  return html`
    <label for="station">Station</label>
    <select id="station" bind:value=${station}>
      <option>Radio 3</option>
      <option>Radio 4</option>
      <option>World Service</option>
    </select>
    <label>Volume <input type="range" min="0" max="10" bind:value=${volume} /> ${volume()}</label>
    <ol>
      ${repeat(heard(), (line) => html`<li>${line}</li>`)}
    </ol>
  `;
});
