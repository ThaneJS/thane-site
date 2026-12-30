import { batch, defineComponent, effect, html, signal } from 'thane';

export const Journey = defineComponent(() => {
  const from = signal('Oslo');
  const to = signal('Bergen');

  effect(() => console.log(`Timetable: ${from()} to ${to()}`));

  const turnRound = () => {
    const start = from();
    batch(() => {
      from(to());
      to(start);
    });
  };

  return html`<p>${from()} to ${to()} <button @click=${turnRound}>The way back</button></p>`;
});
